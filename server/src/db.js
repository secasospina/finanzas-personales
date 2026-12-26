const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('Falta la variable DATABASE_URL en el archivo .env');
}

// Pool: mantiene varias conexiones abiertas y las reutiliza
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = pool;
