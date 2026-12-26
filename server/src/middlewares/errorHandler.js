const AppError = require('../utils/AppError');

// Middleware global de errores: Express lo reconoce por sus 4 parámetros
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Error esperado: mostramos su mensaje y su código
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // JSON mal escrito en el cuerpo de la petición
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }

  // Error inesperado: el detalle solo en la terminal, nunca al usuario
  console.error(err);
  return res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = errorHandler;
