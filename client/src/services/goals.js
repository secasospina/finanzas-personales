import { request } from './api.js';

// Guarda las metas: tres porcentajes enteros que deben sumar 100
export async function updateGoals({ needs_pct, wants_pct, savings_pct }) {
  const { goals } = await request('/goals', {
    method: 'PUT',
    body: { needs_pct, wants_pct, savings_pct },
  });

  return goals;
}
