const request = require('supertest');

const app = require('../src/app');
const { pool, resetDatabase, closeDatabase } = require('./helpers/db');
const { createLoggedInAgent } = require('./helpers/auth');

const BASE = '/api/transactions';

beforeEach(resetDatabase);
afterAll(closeDatabase);

// Crea un usuario con sesión, una fuente de ingreso y toma su categoría "Mercado"
async function setupUser(email = 'sebastian@example.com') {
  const agent = await createLoggedInAgent(email);

  const source = await agent
    .post('/api/income-sources')
    .send({ name: 'Contrato Alcaldía', type: 'fees', frequency: 'monthly' });

  const categories = await agent.get('/api/categories');
  const mercado = categories.body.categories.find((category) => category.name === 'Mercado');

  return { agent, sourceId: source.body.incomeSource.id, mercadoId: mercado.id };
}

function income(sourceId, overrides = {}) {
  return {
    type: 'income',
    amount: 2500000,
    transaction_date: '2026-12-01',
    income_source_id: sourceId,
    ...overrides,
  };
}

function expense(categoryId, overrides = {}) {
  return {
    type: 'expense',
    amount: 85000,
    transaction_date: '2026-12-05',
    category_id: categoryId,
    note: 'Mercado de la semana',
    ...overrides,
  };
}

describe('Movimientos: acceso', () => {
  it('exige sesión iniciada', async () => {
    const res = await request(app).get(BASE);

    expect(res.status).toBe(401);
  });
});

describe('POST /api/transactions', () => {
  it('registra un ingreso con el nombre de su fuente', async () => {
    const { agent, sourceId } = await setupUser();

    const res = await agent.post(BASE).send(income(sourceId));

    expect(res.status).toBe(201);
    expect(res.body.transaction).toMatchObject({
      type: 'income',
      amount: 2500000, // número, no texto
      transaction_date: '2026-12-01',
      income_source_name: 'Contrato Alcaldía',
      category_id: null,
    });
  });

  it('registra un egreso con su categoría y grupo', async () => {
    const { agent, mercadoId } = await setupUser();

    const res = await agent.post(BASE).send(expense(mercadoId));

    expect(res.status).toBe(201);
    expect(res.body.transaction).toMatchObject({
      type: 'expense',
      amount: 85000,
      category_name: 'Mercado',
      budget_group: 'needs',
      note: 'Mercado de la semana',
    });
  });

  it.each([
    ['monto cero', { amount: 0 }],
    ['monto negativo', { amount: -5000 }],
    ['monto con decimales', { amount: 1500.5 }],
    ['monto como texto', { amount: '85000' }],
    ['fecha inexistente', { transaction_date: '2026-02-30' }],
    ['fecha con otro formato', { transaction_date: '05/12/2026' }],
  ])('responde 400 con %s', async (_caso, overrides) => {
    const { agent, mercadoId } = await setupUser();

    const res = await agent.post(BASE).send(expense(mercadoId, overrides));

    expect(res.status).toBe(400);
  });

  it('responde 400 si un ingreso no tiene fuente o trae categoría', async () => {
    const { agent, sourceId, mercadoId } = await setupUser();

    const sinFuente = await agent.post(BASE).send(income(null));
    const conCategoria = await agent.post(BASE).send(income(sourceId, { category_id: mercadoId }));

    expect(sinFuente.status).toBe(400);
    expect(conCategoria.status).toBe(400);
  });

  it('responde 400 si un egreso no tiene categoría', async () => {
    const { agent } = await setupUser();

    const res = await agent.post(BASE).send(expense(null));

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Un egreso necesita una categoría' });
  });

  it('no permite usar la categoría de otro usuario', async () => {
    const yo = await setupUser('yo@example.com');
    const otro = await setupUser('otro@example.com');

    const res = await yo.agent.post(BASE).send(expense(otro.mercadoId));

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'La categoría no existe' });
  });
});

describe('GET /api/transactions', () => {
  it('lista solo los movimientos del mes pedido, del más reciente al más antiguo', async () => {
    const { agent, sourceId, mercadoId } = await setupUser();
    await agent.post(BASE).send(income(sourceId, { transaction_date: '2026-12-01' }));
    await agent.post(BASE).send(expense(mercadoId, { transaction_date: '2026-12-20' }));
    await agent.post(BASE).send(expense(mercadoId, { transaction_date: '2026-11-30' }));

    const res = await agent.get(`${BASE}?month=2026-12`);

    expect(res.status).toBe(200);
    expect(res.body.month).toBe('2026-12');
    expect(res.body.transactions.map((t) => t.transaction_date)).toEqual(['2026-12-20', '2026-12-01']);
  });

  it('responde 400 si el mes no tiene el formato AAAA-MM', async () => {
    const { agent } = await setupUser();

    const res = await agent.get(`${BASE}?month=diciembre`);

    expect(res.status).toBe(400);
  });

  it('no muestra los movimientos de otro usuario', async () => {
    const yo = await setupUser('yo@example.com');
    const otro = await setupUser('otro@example.com');
    await otro.agent.post(BASE).send(expense(otro.mercadoId));

    const res = await yo.agent.get(`${BASE}?month=2026-12`);

    expect(res.body.transactions).toEqual([]);
  });
});

describe('PATCH /api/transactions/:id', () => {
  it('edita solo lo enviado', async () => {
    const { agent, mercadoId } = await setupUser();
    const { body } = await agent.post(BASE).send(expense(mercadoId));

    const res = await agent.patch(`${BASE}/${body.transaction.id}`).send({ amount: 92000 });

    expect(res.status).toBe(200);
    expect(res.body.transaction).toMatchObject({
      amount: 92000,
      category_name: 'Mercado',
      note: 'Mercado de la semana',
    });
  });

  it('al cambiar de egreso a ingreso exige la fuente', async () => {
    const { agent, sourceId, mercadoId } = await setupUser();
    const { body } = await agent.post(BASE).send(expense(mercadoId));
    const url = `${BASE}/${body.transaction.id}`;

    const sinFuente = await agent.patch(url).send({ type: 'income' });
    const conFuente = await agent.patch(url).send({ type: 'income', income_source_id: sourceId });

    expect(sinFuente.status).toBe(400);
    expect(conFuente.status).toBe(200);
    expect(conFuente.body.transaction).toMatchObject({ type: 'income', category_id: null });
  });

  it('responde 404 al editar el movimiento de otro usuario', async () => {
    const duenio = await setupUser('duenio@example.com');
    const intruso = await setupUser('intruso@example.com');
    const { body } = await duenio.agent.post(BASE).send(expense(duenio.mercadoId));

    const res = await intruso.agent.patch(`${BASE}/${body.transaction.id}`).send({ amount: 1 });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/transactions/:id', () => {
  it('hace borrado suave y el movimiento deja de aparecer', async () => {
    const { agent, mercadoId } = await setupUser();
    const { body } = await agent.post(BASE).send(expense(mercadoId));
    const { id } = body.transaction;

    const res = await agent.delete(`${BASE}/${id}`);
    expect(res.status).toBe(204);

    const list = await agent.get(`${BASE}?month=2026-12`);
    expect(list.body.transactions).toEqual([]);

    const { rows } = await pool.query('SELECT deleted_at FROM transactions WHERE id = $1', [id]);
    expect(rows[0].deleted_at).not.toBeNull();
  });

  it('una categoría con movimientos no se puede borrar (409)', async () => {
    const { agent, mercadoId } = await setupUser();
    await agent.post(BASE).send(expense(mercadoId));

    const res = await agent.delete(`/api/categories/${mercadoId}`);

    expect(res.status).toBe(409);
  });
});
