// Todas las rutas de la API empiezan con /api
export const API_URL = '/api';

// Error de la API, con el código HTTP por si una pantalla necesita distinguirlo
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const CONNECTION_ERROR = 'No pudimos conectar con el servidor. Intenta de nuevo.';
const TOO_MANY_REQUESTS_ERROR = 'Demasiados intentos. Espera unos minutos y vuelve a intentar.';

// Hace una petición a la API y devuelve los datos; si algo falla, lanza ApiError
// Ejemplo: request('/auth/register', { method: 'POST', body: { name, email, password } })
export async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch solo falla cuando no hay conexión
    throw new ApiError(0, CONNECTION_ERROR);
  }

  // 429: el límite de intentos de Vercel frenó la petición antes de llegar a nuestra API
  if (response.status === 429) throw new ApiError(429, TOO_MANY_REQUESTS_ERROR);

  // 204: todo salió bien, pero no hay datos que leer
  if (response.status === 204) return null;

  // Si la respuesta no es JSON, no viene de nuestra API (ej: servidor apagado)
  const data = await response.json().catch(() => null);

  // fetch no falla con respuestas 4xx o 5xx: hay que revisar response.ok
  if (!response.ok || data === null) {
    throw new ApiError(response.status, data?.error ?? CONNECTION_ERROR);
  }

  return data;
}
