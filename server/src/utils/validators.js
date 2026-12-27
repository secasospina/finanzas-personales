// Formato de correo: parte-local@dominio.extension
// - parte local: letras, números y . _ % + - (sin empezar, terminar ni repetir puntos)
// - dominio: etiquetas de letras, números y guiones separadas por puntos
// - extensión: al menos 2 letras (.co, .com, .edu.co ...)
const EMAIL_REGEX =
  /^[a-z0-9_%+-]+(\.[a-z0-9_%+-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i;

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  if (email.length > 254) return false; // largo máximo de un correo (RFC 5321)

  const [localPart] = email.split('@');
  if (localPart.length > 64) return false; // largo máximo antes de la @

  return EMAIL_REGEX.test(email);
}

// Formato de un UUID (el tipo de id de nuestras tablas)
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value);
}

module.exports = { isValidEmail, isValidUuid };
