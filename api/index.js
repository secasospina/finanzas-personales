// Punto de entrada de la API en Vercel.
// Vercel convierte cada archivo de esta carpeta en una función que se despierta
// con cada petición; aquí solo le entregamos nuestra app de Express
module.exports = require('../server/src/app');
