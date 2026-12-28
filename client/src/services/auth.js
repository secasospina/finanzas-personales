import { request } from './api.js';

// Crea una cuenta y devuelve el usuario creado
export async function register({ name, email, password }) {
  const { user } = await request('/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });

  return user;
}

// Inicia sesión y devuelve el usuario. El token llega en una cookie que el
// navegador guarda y envía solo: aquí nunca lo vemos
export async function login({ email, password }) {
  const { user } = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });

  return user;
}

// Cierra la sesión: el servidor borra la cookie
export async function logout() {
  await request('/auth/logout', { method: 'POST' });
}
