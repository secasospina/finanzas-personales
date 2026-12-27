import { request } from './api.js';

// Crea una cuenta y devuelve el usuario creado
export async function register({ name, email, password }) {
  const { user } = await request('/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });

  return user;
}
