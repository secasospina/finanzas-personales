// Crea las tablas ejecutando sql/schema.sql en la base de datos del .env
// Uso: npm run db:schema
require('dotenv').config();

const fs = require('node:fs');
const path = require('node:path');
const pool = require('../src/db');

async function runSchema() {
  const schemaPath = path.join(__dirname, '..', 'sql', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  const client = await pool.connect();
  try {
    // Transacción: si algo falla, no queda nada a medias
    await client.query('BEGIN');
    await client.query(sql);
    await client.query('COMMIT');
    console.log('Esquema creado correctamente');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al crear el esquema:', error.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

runSchema();
