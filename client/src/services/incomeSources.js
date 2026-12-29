import { request } from './api.js';

// Devuelve las fuentes de ingreso del usuario
export async function getIncomeSources() {
  const { incomeSources } = await request('/income-sources');

  return incomeSources;
}

// Crea una fuente y la devuelve
export async function createIncomeSource({ name, type, frequency }) {
  const { incomeSource } = await request('/income-sources', {
    method: 'POST',
    body: { name, type, frequency },
  });

  return incomeSource;
}
