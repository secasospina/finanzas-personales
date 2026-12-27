const request = require('supertest');

const app = require('../src/app');
const { resetDatabase, closeDatabase } = require('./helpers/db');
const { createLoggedInAgent } = require('./helpers/auth');
const { escapeCell } = require('../src/utils/csv');

beforeEach(resetDatabase);
afterAll(closeDatabase);

async function setupUser(email = 'sebastian@example.com') {
  const agent = await createLoggedInAgent(email);
  const source = await agent
    .post('/api/income-sources')
    .send({ name: 'Contrato Alcaldía', type: 'fees', frequency: 'monthly' });
  const { body } = await agent.get('/api/categories');
  const mercadoId = body.categories.find((c) => c.name === 'Mercado').id;

  return { agent, sourceId: source.body.incomeSource.id, mercadoId };
}

// El archivo sin la marca UTF-8 inicial, separado en líneas
function csvLines(text) {
  return text.replace(/^\uFEFF/, '').trim().split('\r\n');
}

describe('GET /api/transactions/export', () => {
  it('exige sesión iniciada', async () => {
    const res = await request(app).get('/api/transactions/export');

    expect(res.status).toBe(401);
  });

  it('descarga un CSV con encabezados en español y los movimientos del mes', async () => {
    const { agent, sourceId, mercadoId } = await setupUser();
    await agent.post('/api/transactions').send({
      type: 'income', amount: 2500000, transaction_date: '2026-12-01', income_source_id: sourceId,
    });
    await agent.post('/api/transactions').send({
      type: 'expense', amount: 85000, transaction_date: '2026-12-05', category_id: mercadoId, note: 'Semana 1',
    });
    await agent.post('/api/transactions').send({
      type: 'expense', amount: 1000, transaction_date: '2026-11-30', category_id: mercadoId,
    });

    const res = await agent.get('/api/transactions/export?month=2026-12');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toBe('attachment; filename="movimientos-2026-12.csv"');
    expect(res.text.startsWith('\uFEFF')).toBe(true);
    expect(csvLines(res.text)).toEqual([
      'Fecha;Tipo;Monto;Fuente o categoría;Grupo;Gasto fijo;Nota',
      '2026-12-01;Ingreso;2500000;Contrato Alcaldía;;;',
      '2026-12-05;Egreso;85000;Mercado;Necesidades;No;Semana 1',
    ]);
  });

  it('sin mes exporta todos los movimientos', async () => {
    const { agent, mercadoId } = await setupUser();
    for (const date of ['2026-10-01', '2026-11-01', '2026-12-01']) {
      await agent.post('/api/transactions').send({
        type: 'expense', amount: 1000, transaction_date: date, category_id: mercadoId,
      });
    }

    const res = await agent.get('/api/transactions/export');

    expect(res.headers['content-disposition']).toBe('attachment; filename="movimientos.csv"');
    expect(csvLines(res.text)).toHaveLength(4); // encabezado + 3 movimientos
  });

  it('no incluye los movimientos de otro usuario', async () => {
    const yo = await setupUser('yo@example.com');
    const otro = await setupUser('otro@example.com');
    await otro.agent.post('/api/transactions').send({
      type: 'expense', amount: 1000, transaction_date: '2026-12-01', category_id: otro.mercadoId,
    });

    const res = await yo.agent.get('/api/transactions/export');

    expect(csvLines(res.text)).toHaveLength(1); // solo el encabezado
  });

  it('responde 400 si el mes no es válido', async () => {
    const { agent } = await setupUser();

    const res = await agent.get('/api/transactions/export?month=12-2026');

    expect(res.status).toBe(400);
  });
});

describe('Escapado de celdas CSV', () => {
  it('pone entre comillas los textos con punto y coma, comillas o saltos de línea', () => {
    expect(escapeCell('pan; leche')).toBe('"pan; leche"');
    expect(escapeCell('el "mejor" café')).toBe('"el ""mejor"" café"');
    expect(escapeCell('línea 1\nlínea 2')).toBe('"línea 1\nlínea 2"');
  });

  it('neutraliza textos que Excel ejecutaría como fórmula', () => {
    expect(escapeCell('=HYPERLINK("http://malo.com")')).toBe('"\'=HYPERLINK(""http://malo.com"")"');
    expect(escapeCell('+57 300')).toBe("'+57 300");
    expect(escapeCell('@usuario')).toBe("'@usuario");
  });

  it('deja intactos los números y las celdas vacías', () => {
    expect(escapeCell(85000)).toBe('85000');
    expect(escapeCell(null)).toBe('');
  });
});
