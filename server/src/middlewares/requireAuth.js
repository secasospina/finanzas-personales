const jwt = require('jsonwebtoken');

const AppError = require('../utils/AppError');
const { AUTH_COOKIE_NAME } = require('../utils/authCookie');

// Protege una ruta: solo deja pasar peticiones con un token válido
function requireAuth(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    throw new AppError(401, 'Debes iniciar sesión');
  }

  try {
    // Verifica la firma y el vencimiento; solo acepta el algoritmo con el que firmamos
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.userId = payload.sub; // id del usuario, disponible para la ruta
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new AppError(401, 'Tu sesión expiró, inicia sesión de nuevo');
    }
    throw new AppError(401, 'Sesión inválida, inicia sesión de nuevo');
  }
}

module.exports = requireAuth;
