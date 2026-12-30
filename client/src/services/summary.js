import { request } from './api.js';

// Devuelve el resumen de un mes ('AAAA-MM'): totales, saldo y gasto por grupo
export async function getSummary(month) {
  const { summary } = await request(`/summary?month=${month}`);

  return summary;
}
