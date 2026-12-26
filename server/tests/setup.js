// Carga las variables de .env.test para que las pruebas usen la base de pruebas
const fs = require('node:fs');
const path = require('node:path');

const envTestPath = path.join(__dirname, '..', '.env.test');

// Protección: sin .env.test no se corren pruebas, para no tocar la base real
if (!fs.existsSync(envTestPath)) {
  throw new Error('Falta el archivo .env.test: las pruebas necesitan su propia base de datos');
}

require('dotenv').config({ path: envTestPath, override: true, quiet: true });
process.env.NODE_ENV = 'test';
