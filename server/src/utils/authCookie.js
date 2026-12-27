const jwt = require('jsonwebtoken');

// Nombre de la cookie donde viaja el token
const AUTH_COOKIE_NAME = 'token';

// Opciones de seguridad comunes (deben ser iguales al crear y al borrar la cookie)
function baseCookieOptions() {
  return {
    httpOnly: true, // el JavaScript de la página no puede leerla
    secure: process.env.NODE_ENV === 'production', // en producción solo viaja por HTTPS
    sameSite: 'lax', // no se envía desde otros sitios (protege contra CSRF)
    path: '/',
  };
}

// Opciones para crear la cookie: vence junto con el token
function authCookieOptions(token) {
  const { exp } = jwt.decode(token); // fecha de vencimiento del token, en segundos

  return { ...baseCookieOptions(), expires: new Date(exp * 1000) };
}

module.exports = { AUTH_COOKIE_NAME, authCookieOptions, baseCookieOptions };
