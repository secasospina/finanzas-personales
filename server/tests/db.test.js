const { pool, resetDatabase, closeDatabase } = require('./helpers/db');

afterAll(closeDatabase);

describe('Base de datos de pruebas', () => {
  it('tiene las cinco tablas del esquema', async () => {
    const { rows } = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    expect(rows.map((row) => row.table_name)).toEqual([
      'categories',
      'goals',
      'income_sources',
      'transactions',
      'users',
    ]);
  });

  it('puede vaciar las tablas', async () => {
    await resetDatabase();

    const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM users');
    expect(rows[0].total).toBe(0);
  });
});
