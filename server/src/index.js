require('dotenv').config();

const app = require('./app');
const pool = require('./db');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    // Prueba de conexión antes de encender el servidor
    const { rows } = await pool.query('SELECT NOW() AS now');
    console.log(`Conectado a la base de datos (${rows[0].now.toISOString()})`);

    app.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo conectar a la base de datos:', error.message);
    process.exit(1);
  }
}

start();
