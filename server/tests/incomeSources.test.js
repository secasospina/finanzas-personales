const request = require('supertest');

const app = require('../src/app');
const { pool, resetDatabase, closeDatabase } = require('./helpers/db');
const { createLoggedInAgent } = require('./helpers/auth');

const BASE = '/api/income-sources';
const contrato = { name: 'Contrato Alcaldía', type: 'fees', frequency: 'monthly' };

beforeEach(resetDatabase);
afterAll(closeDatabase);

describe('Fuentes de ingreso: acceso', () => {
  it('exige sesión iniciada', async () => {
    const res = await request(app).get(BASE);

    expect(res.status).toBe(401);
  });
});

describe('POST /api/income-sources', () => {
  it('crea la fuente y responde 201', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.post(BASE).send({ ...contrato, name: '  Contrato Alcaldía  ' });

    expect(res.status).toBe(201);
    expect(res.body.incomeSource).toMatchObject({ ...contrato, is_active: true });
    expect(res.body.incomeSource).not.toHaveProperty('user_id');
  });

  it('responde 400 si el tipo o la frecuencia no son válidos', async () => {
    const agent = await createLoggedInAgent();

    const badType = await agent.post(BASE).send({ ...contrato, type: 'regalo' });
    const badFrequency = await agent.post(BASE).send({ ...contrato, frequency: 'diaria' });

    expect(badType.status).toBe(400);
    expect(badFrequency.status).toBe(400);
  });

  it('responde 409 si ya tengo una fuente con ese nombre', async () => {
    const agent = await createLoggedInAgent();
    await agent.post(BASE).send(contrato);

    const res = await agent.post(BASE).send(contrato);

    expect(res.status).toBe(409);
  });
});

describe('GET /api/income-sources', () => {
  it('lista solo mis fuentes', async () => {
    const yo = await createLoggedInAgent('yo@example.com');
    const otro = await createLoggedInAgent('otro@example.com');
    await yo.post(BASE).send(contrato);
    await otro.post(BASE).send({ ...contrato, name: 'Fuente del otro' });

    const res = await yo.get(BASE);

    expect(res.status).toBe(200);
    expect(res.body.incomeSources.map((source) => source.name)).toEqual(['Contrato Alcaldía']);
  });
});

describe('PATCH /api/income-sources/:id', () => {
  it('edita solo los campos enviados y permite desactivar', async () => {
    const agent = await createLoggedInAgent();
    const { body } = await agent.post(BASE).send(contrato);

    const res = await agent
      .patch(`${BASE}/${body.incomeSource.id}`)
      .send({ frequency: 'biweekly', is_active: false });

    expect(res.status).toBe(200);
    expect(res.body.incomeSource).toMatchObject({
      name: 'Contrato Alcaldía',
      frequency: 'biweekly',
      is_active: false,
    });
  });

  it('responde 400 si no llega ningún campo', async () => {
    const agent = await createLoggedInAgent();
    const { body } = await agent.post(BASE).send(contrato);

    const res = await agent.patch(`${BASE}/${body.incomeSource.id}`).send({});

    expect(res.status).toBe(400);
  });

  it('responde 404 con un id inválido', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.patch(`${BASE}/no-es-un-id`).send({ name: 'X' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/income-sources/:id', () => {
  it('hace borrado suave: deja de aparecer pero la fila sigue en la base', async () => {
    const agent = await createLoggedInAgent();
    const { body } = await agent.post(BASE).send(contrato);
    const { id } = body.incomeSource;

    const res = await agent.delete(`${BASE}/${id}`);
    expect(res.status).toBe(204);

    const list = await agent.get(BASE);
    expect(list.body.incomeSources).toEqual([]);

    const { rows } = await pool.query('SELECT deleted_at FROM income_sources WHERE id = $1', [id]);
    expect(rows[0].deleted_at).not.toBeNull();
  });

  it('permite crear de nuevo una fuente con el nombre de una borrada', async () => {
    const agent = await createLoggedInAgent();
    const { body } = await agent.post(BASE).send(contrato);
    await agent.delete(`${BASE}/${body.incomeSource.id}`);

    const res = await agent.post(BASE).send(contrato);

    expect(res.status).toBe(201);
  });
});

describe('Aislamiento entre usuarios', () => {
  it('no puedo editar ni borrar la fuente de otro usuario (404)', async () => {
    const duenio = await createLoggedInAgent('duenio@example.com');
    const intruso = await createLoggedInAgent('intruso@example.com');
    const { body } = await duenio.post(BASE).send(contrato);
    const { id } = body.incomeSource;

    const edit = await intruso.patch(`${BASE}/${id}`).send({ name: 'Hackeada' });
    const remove = await intruso.delete(`${BASE}/${id}`);

    expect(edit.status).toBe(404);
    expect(remove.status).toBe(404);

    // La fuente del dueño sigue intacta
    const list = await duenio.get(BASE);
    expect(list.body.incomeSources[0].name).toBe('Contrato Alcaldía');
  });
});
