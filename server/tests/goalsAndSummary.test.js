const request = require('supertest');

const app = require('../src/app');
const { resetDatabase, closeDatabase } = require('./helpers/db');
const { createLoggedInAgent } = require('./helpers/auth');

beforeEach(resetDatabase);
afterAll(closeDatabase);

// Usuario con sesión, una fuente de ingreso y sus categorías por nombre
async function setupUser(email = 'sebastian@example.com') {
  const agent = await createLoggedInAgent(email);
  const source = await agent
    .post('/api/income-sources')
    .send({ name: 'Contrato', type: 'fees', frequency: 'monthly' });
  const { body } = await agent.get('/api/categories');
  const category = (name) => body.categories.find((c) => c.name === name).id;

  return { agent, sourceId: source.body.incomeSource.id, category };
}

function addIncome(agent, sourceId, amount, date) {
  return agent
    .post('/api/transactions')
    .send({ type: 'income', amount, transaction_date: date, income_source_id: sourceId })
    .expect(201);
}

function addExpense(agent, categoryId, amount, date) {
  return agent
    .post('/api/transactions')
    .send({ type: 'expense', amount, transaction_date: date, category_id: categoryId })
    .expect(201);
}

describe('Metas: /api/goals', () => {
  it('exige sesión iniciada', async () => {
    const res = await request(app).get('/api/goals');

    expect(res.status).toBe(401);
  });

  it('por defecto son 50/30/20', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.get('/api/goals');

    expect(res.status).toBe(200);
    expect(res.body.goals).toMatchObject({ needs_pct: 50, wants_pct: 30, savings_pct: 20 });
  });

  it('se pueden cambiar si suman 100', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.put('/api/goals').send({ needs_pct: 60, wants_pct: 10, savings_pct: 30 });

    expect(res.status).toBe(200);
    expect(res.body.goals).toMatchObject({ needs_pct: 60, wants_pct: 10, savings_pct: 30 });
  });

  it.each([
    ['no suman 100', { needs_pct: 50, wants_pct: 30, savings_pct: 30 }],
    ['tienen decimales', { needs_pct: 50.5, wants_pct: 29.5, savings_pct: 20 }],
    ['falta un porcentaje', { needs_pct: 50, wants_pct: 50 }],
    ['hay uno negativo', { needs_pct: 110, wants_pct: -10, savings_pct: 0 }],
  ])('responde 400 si %s', async (_caso, goals) => {
    const agent = await createLoggedInAgent();

    const res = await agent.put('/api/goals').send(goals);

    expect(res.status).toBe(400);
  });
});

describe('Resumen: /api/summary', () => {
  it('exige sesión iniciada', async () => {
    const res = await request(app).get('/api/summary');

    expect(res.status).toBe(401);
  });

  it('un mes sin movimientos da ceros y porcentajes nulos', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.get('/api/summary?month=2026-12');

    expect(res.status).toBe(200);
    expect(res.body.summary).toMatchObject({
      month: '2026-12',
      income_total: 0,
      expense_total: 0,
      available: 0,
      fixed_pct: null,
    });
  });

  it('calcula totales, grupos frente a la meta y gastos fijos', async () => {
    const { agent, sourceId, category } = await setupUser();
    await addIncome(agent, sourceId, 3000000, '2026-12-01');
    await addExpense(agent, category('Arriendo o cuota de vivienda'), 900000, '2026-12-02'); // necesidad fija
    await addExpense(agent, category('Mercado'), 400000, '2026-12-05'); // necesidad variable
    await addExpense(agent, category('Restaurantes y domicilios'), 150000, '2026-12-10'); // gusto
    await addExpense(agent, category('Pago de deudas'), 500000, '2026-12-15'); // ahorro y deudas, fija

    const { body } = await agent.get('/api/summary?month=2026-12');
    const { summary } = body;

    expect(summary).toMatchObject({
      income_total: 3000000,
      expense_total: 1950000,
      month_balance: 1050000,
      previous_balance: 0,
      available: 1050000,
      fixed_total: 1400000, // arriendo + deudas
      fixed_pct: 46.7,
    });

    // Necesidades: meta 50 % de 3.000.000 = 1.500.000; gastado 1.300.000
    expect(summary.groups).toContainEqual({
      group: 'needs',
      spent: 1300000,
      spent_pct: 43.3,
      goal_pct: 50,
      goal_amount: 1500000,
      remaining: 200000,
    });
    // Gustos: meta 30 % = 900.000; gastado 150.000
    expect(summary.groups).toContainEqual(
      expect.objectContaining({ group: 'wants', spent: 150000, remaining: 750000 })
    );
  });

  it('suma el saldo de los meses anteriores', async () => {
    const { agent, sourceId, category } = await setupUser();
    await addIncome(agent, sourceId, 1000000, '2026-11-01');
    await addExpense(agent, category('Mercado'), 700000, '2026-11-10'); // sobran 300.000 en noviembre
    await addIncome(agent, sourceId, 2000000, '2026-12-01');
    await addExpense(agent, category('Mercado'), 500000, '2026-12-03');

    const { body } = await agent.get('/api/summary?month=2026-12');

    expect(body.summary).toMatchObject({
      previous_balance: 300000,
      month_balance: 1500000,
      available: 1800000,
    });
  });

  it('usa las metas personalizadas del usuario', async () => {
    const { agent, sourceId, category } = await setupUser();
    await agent.put('/api/goals').send({ needs_pct: 60, wants_pct: 10, savings_pct: 30 });
    await addIncome(agent, sourceId, 1000000, '2026-12-01');
    await addExpense(agent, category('Ropa'), 150000, '2026-12-08');

    const { body } = await agent.get('/api/summary?month=2026-12');

    // Gustos: meta 10 % = 100.000; gastado 150.000 → se pasó por 50.000
    expect(body.summary.groups).toContainEqual(
      expect.objectContaining({ group: 'wants', goal_amount: 100000, remaining: -50000 })
    );
  });

  it('no cuenta movimientos borrados ni de otros usuarios', async () => {
    const yo = await setupUser('yo@example.com');
    const otro = await setupUser('otro@example.com');
    await addIncome(otro.agent, otro.sourceId, 9000000, '2026-12-01');
    const { body: created } = await addIncome(yo.agent, yo.sourceId, 500000, '2026-12-01');
    await yo.agent.delete(`/api/transactions/${created.transaction.id}`);

    const { body } = await yo.agent.get('/api/summary?month=2026-12');

    expect(body.summary.income_total).toBe(0);
  });

  it('responde 400 si el mes no es válido', async () => {
    const agent = await createLoggedInAgent();

    const res = await agent.get('/api/summary?month=2026-13');

    expect(res.status).toBe(400);
  });
});
