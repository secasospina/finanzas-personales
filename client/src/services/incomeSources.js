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

// Cambia solo los campos que recibe y devuelve la fuente actualizada
// Ejemplo: updateIncomeSource(id, { is_active: false })
export async function updateIncomeSource(id, changes) {
  const { incomeSource } = await request(`/income-sources/${id}`, {
    method: 'PATCH',
    body: changes,
  });

  return incomeSource;
}

// Elimina una fuente. La API no lo permite si tiene movimientos
export async function deleteIncomeSource(id) {
  await request(`/income-sources/${id}`, { method: 'DELETE' });
}
