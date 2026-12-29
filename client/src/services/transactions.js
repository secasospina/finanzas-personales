import { API_URL, request } from './api.js';

// Devuelve los movimientos de un mes ('AAAA-MM')
export async function getTransactions(month) {
  const { transactions } = await request(`/transactions?month=${month}`);

  return transactions;
}

// Crea un movimiento y lo devuelve.
// Un ingreso lleva income_source_id; un gasto, category_id
export async function createTransaction(data) {
  const { transaction } = await request('/transactions', { method: 'POST', body: data });

  return transaction;
}

// Cambia solo los campos que recibe y devuelve el movimiento actualizado
export async function updateTransaction(id, changes) {
  const { transaction } = await request(`/transactions/${id}`, {
    method: 'PATCH',
    body: changes,
  });

  return transaction;
}

export async function deleteTransaction(id) {
  await request(`/transactions/${id}`, { method: 'DELETE' });
}

// Dirección que descarga los movimientos de un mes en CSV
export function getExportUrl(month) {
  return `${API_URL}/transactions/export?month=${month}`;
}
