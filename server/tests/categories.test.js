const request = require('supertest');

const app = require('../src/app');
const { pool, resetDatabase, closeDatabase } = require('./helpers/db');
const { createLoggedInAgent } = require('./helpers/auth');
const { DEFAULT_CATEGORIES } = require('../src/services/categories.service');

const BASE = '/api/categories';
const gimnasio = { name: 'Gimnasio', budget_group: 'wants', is_fixed: true };

beforeEach(resetDatabase);
afterAll(closeDatabase);

function findByName(categories, name) {
  return categories.find((category) => category.name === name);
}

describe('Categorías: acceso', () => {
  it('exige sesión iniciada', async () => {
    const res = await request(app).get(BASE);

    expect(res.status).toBe(401);
  });
});

describe('Categorías por defecto', () => {
  it('se crean al registrarse', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.get(BASE);

    expect(res.status).toBe(200);
    expect(res.body.categories).toHaveLength(DEFAULT_CATEGORIES.length);
    expect(findByName(res.body.categories, 'Mercado')).toMatchObject({
      budget_group: 'needs',
      is_fixed: false,
      is_active: true,
    });
  });

  it('se pueden modificar: por ejemplo, Mercado como gasto fijo', async () => {
    const agent = await createLoggedInAgent();
    const { body } = await agent.get(BASE);
    const mercado = findByName(body.categories, 'Mercado');

    const res = await agent.patch(`${BASE}/${mercado.id}`).send({ is_fixed: true });

    expect(res.status).toBe(200);
    expect(res.body.category).toMatchObject({ name: 'Mercado', is_fixed: true });
  });

  it('cambiar las mías no afecta las de otro usuario', async () => {
    const yo = await createLoggedInAgent('yo@example.com');
    const otro = await createLoggedInAgent('otro@example.com');
    const { body } = await yo.get(BASE);
    await yo.patch(`${BASE}/${findByName(body.categories, 'Mercado').id}`).send({ is_fixed: true });

    const res = await otro.get(BASE);

    expect(findByName(res.body.categories, 'Mercado').is_fixed).toBe(false);
  });
});

describe('POST /api/categories', () => {
  it('crea la categoría y responde 201', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.post(BASE).send(gimnasio);

    expect(res.status).toBe(201);
    expect(res.body.category).toMatchObject({ ...gimnasio, is_active: true });
    expect(res.body.category).not.toHaveProperty('user_id');
  });

  it('si no se envía is_fixed, la crea como variable', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.post(BASE).send({ name: 'Mascotas', budget_group: 'needs' });

    expect(res.body.category.is_fixed).toBe(false);
  });

  it('responde 400 si el grupo no es válido', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.post(BASE).send({ ...gimnasio, budget_group: 'lujos' });

    expect(res.status).toBe(400);
  });

  it('responde 409 si el nombre ya existe (por ejemplo, una por defecto)', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.post(BASE).send({ name: 'Mercado', budget_group: 'needs' });

    expect(res.status).toBe(409);
  });
});

describe('DELETE /api/categories/:id', () => {
  it('hace borrado suave', async () => {
    const agent = await createLoggedInAgent();
    const { body } = await agent.post(BASE).send(gimnasio);
    const { id } = body.category;

    const res = await agent.delete(`${BASE}/${id}`);
    expect(res.status).toBe(204);

    const list = await agent.get(BASE);
    expect(findByName(list.body.categories, 'Gimnasio')).toBeUndefined();

    const { rows } = await pool.query('SELECT deleted_at FROM categories WHERE id = $1', [id]);
    expect(rows[0].deleted_at).not.toBeNull();
  });
});

describe('Aislamiento entre usuarios', () => {
  it('no puedo editar ni borrar la categoría de otro usuario (404)', async () => {
    const duenio = await createLoggedInAgent('duenio@example.com');
    const intruso = await createLoggedInAgent('intruso@example.com');
    const { body } = await duenio.post(BASE).send(gimnasio);
    const { id } = body.category;

    const edit = await intruso.patch(`${BASE}/${id}`).send({ name: 'Hackeada' });
    const remove = await intruso.delete(`${BASE}/${id}`);

    expect(edit.status).toBe(404);
    expect(remove.status).toBe(404);
  });
});
