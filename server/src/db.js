const { attachDatabasePool } = require('@vercel/functions');
const { Pool, types } = require('pg');

if (!process.env.DATABASE_URL) {
  throw new Error('Falta la variable DATABASE_URL en el archivo .env');
}

// pg devuelve los BIGINT (como amount) como texto, porque pueden superar el entero
// más grande que JavaScript maneja con precisión. Nuestros montos tienen un tope
// muy por debajo de ese límite, así que es seguro convertirlos a número.
const BIGINT_OID = 20;
types.setTypeParser(BIGINT_OID, (value) => Number(value));

// DATE se deja como texto 'YYYY-MM-DD' para evitar corrimientos por zona horaria
const DATE_OID = 1082;
types.setTypeParser(DATE_OID, (value) => value);

// Pool: mantiene varias conexiones abiertas y las reutiliza
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// En Vercel, cierra las conexiones sin uso antes de que la función se duerma.
// En el computador no cambia nada
attachDatabasePool(pool);

module.exports = pool;
