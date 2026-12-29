import { request } from './api.js';

// Devuelve las categorías de gasto del usuario
export async function getCategories() {
  const { categories } = await request('/categories');

  return categories;
}

// Crea una categoría y la devuelve
export async function createCategory({ name, budget_group, is_fixed }) {
  const { category } = await request('/categories', {
    method: 'POST',
    body: { name, budget_group, is_fixed },
  });

  return category;
}

// Cambia solo los campos que recibe y devuelve la categoría actualizada
export async function updateCategory(id, changes) {
  const { category } = await request(`/categories/${id}`, {
    method: 'PATCH',
    body: changes,
  });

  return category;
}

// Elimina una categoría. La API no lo permite si tiene movimientos
export async function deleteCategory(id) {
  await request(`/categories/${id}`, { method: 'DELETE' });
}
