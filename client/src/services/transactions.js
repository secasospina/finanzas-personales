import { request } from './api.js';

// Devuelve los movimientos del mes actual: { month: 'AAAA-MM', transactions: [...] }
export async function getTransactions() {
  return request('/transactions');
}

// Crea un movimiento y lo devuelve.
// Un ingreso lleva income_source_id; un gasto, category_id
export async function createTransaction(data) {
  const { transaction } = await request('/transactions', { method: 'POST', body: data });

  return transaction;
}
