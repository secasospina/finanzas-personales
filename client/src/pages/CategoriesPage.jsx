import { useEffect, useState } from 'react';

import Alert from '../components/Alert/Alert.jsx';
import Button from '../components/Button/Button.jsx';
import Card from '../components/Card/Card.jsx';
import CategoryCard from '../components/CategoryCard/CategoryCard.jsx';
import CategoryForm from '../components/CategoryForm/CategoryForm.jsx';
import { GROUP_LABELS } from '../constants/categories.js';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../services/categories.js';
import styles from './ListPage.module.css';

// Categorías de un grupo, en orden alfabético
function getGroupCategories(categories, group) {
  return categories
    .filter((category) => category.budget_group === group)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

function CategoriesPage() {
  const [categories, setCategories] = useState(null); // null: todavía no han llegado
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Al abrir la pantalla, pide las categorías a la API
  useEffect(() => {
    let isCancelled = false;

    async function loadCategories() {
      try {
        const data = await getCategories();
        if (!isCancelled) setCategories(data);
      } catch (err) {
        if (!isCancelled) setError(err.message);
      }
    }

    loadCategories();

    return () => {
      isCancelled = true;
    };
  }, []);

  function openForm() {
    setSuccessMessage('');
    setIsFormOpen(true);
  }

  async function handleCreate(values) {
    const newCategory = await createCategory(values);

    setCategories((current) => [...current, newCategory]);
    setIsFormOpen(false);

    // La categoría puede quedar más abajo, fuera de la vista: el mensaje dice dónde está
    setSuccessMessage(`"${newCategory.name}" quedó en ${GROUP_LABELS[newCategory.budget_group]}.`);
  }

  async function handleUpdate(id, changes) {
    const updatedCategory = await updateCategory(id, changes);

    setSuccessMessage(''); // el mensaje anterior ya podría no ser cierto
    setCategories((current) =>
      current.map((category) => (category.id === id ? updatedCategory : category)),
    );
  }

  async function handleDelete(id) {
    await deleteCategory(id);

    setSuccessMessage('');
    setCategories((current) => current.filter((category) => category.id !== id));
  }

  return (
    <div className={styles.page}>
      <h1>Categorías</h1>

      {error && <Alert>{error}</Alert>}
      {!categories && !error && <p role="status">Cargando…</p>}

      {categories && (
        <>
          {isFormOpen ? (
            <Card>
              <CategoryForm onSubmit={handleCreate} onCancel={() => setIsFormOpen(false)} />
            </Card>
          ) : (
            <Button onClick={openForm}>Agregar categoría</Button>
          )}

          {successMessage && <Alert variant="success">{successMessage}</Alert>}

          {Object.entries(GROUP_LABELS).map(([group, label]) => {
            const groupCategories = getGroupCategories(categories, group);

            return (
              <section key={group} className={styles.group}>
                <h2>{label}</h2>
                {groupCategories.length === 0 ? (
                  <p>No tienes categorías en este grupo.</p>
                ) : (
                  <ul className={styles.list}>
                    {groupCategories.map((category) => (
                      <li key={category.id}>
                        <CategoryCard
                          category={category}
                          onUpdate={handleUpdate}
                          onDelete={handleDelete}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}

export default CategoriesPage;
