const pool = require('../../src/db');

// Deja las tablas vacías antes de cada prueba que use la base de datos
async function resetDatabase() {
  await pool.query(
    'TRUNCATE transactions, categories, income_sources, goals, users RESTART IDENTITY CASCADE'
  );
}

// Cierra las conexiones al terminar, para que Jest pueda finalizar
async function closeDatabase() {
  await pool.end();
}

module.exports = { pool, resetDatabase, closeDatabase };
