import { useEffect, useState } from 'react';

import Alert from '../components/Alert/Alert.jsx';
import Button from '../components/Button/Button.jsx';
import Card from '../components/Card/Card.jsx';
import IncomeSourceCard from '../components/IncomeSourceCard/IncomeSourceCard.jsx';
import IncomeSourceForm from '../components/IncomeSourceForm/IncomeSourceForm.jsx';
import {
  createIncomeSource,
  deleteIncomeSource,
  getIncomeSources,
  updateIncomeSource,
} from '../services/incomeSources.js';
import styles from './IncomeSourcesPage.module.css';

function IncomeSourcesPage() {
  const [sources, setSources] = useState(null); // null: todavía no han llegado
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Al abrir la pantalla, pide las fuentes a la API
  useEffect(() => {
    let isCancelled = false;

    async function loadSources() {
      try {
        const data = await getIncomeSources();
        if (!isCancelled) setSources(data);
      } catch (err) {
        if (!isCancelled) setError(err.message);
      }
    }

    loadSources();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Si falla, el error llega al formulario, que lo muestra
  async function handleCreate(values) {
    const newSource = await createIncomeSource(values);

    // Copia la lista y agrega la nueva al final, sin volver a pedir todo
    setSources((current) => [...current, newSource]);
    setIsFormOpen(false);
  }

  // Edita, activa o desactiva: cambia en la lista solo la fuente actualizada
  async function handleUpdate(id, changes) {
    const updatedSource = await updateIncomeSource(id, changes);

    setSources((current) => current.map((source) => (source.id === id ? updatedSource : source)));
  }

  async function handleDelete(id) {
    await deleteIncomeSource(id);

    setSources((current) => current.filter((source) => source.id !== id));
  }

  return (
    <div className={styles.page}>
      <h1>Fuentes de ingreso</h1>

      {error && <Alert>{error}</Alert>}
      {!sources && !error && <p role="status">Cargando…</p>}

      {sources && (
        <>
          {isFormOpen ? (
            <Card>
              <IncomeSourceForm onSubmit={handleCreate} onCancel={() => setIsFormOpen(false)} />
            </Card>
          ) : (
            <Button onClick={() => setIsFormOpen(true)}>Agregar fuente</Button>
          )}

          {sources.length === 0 ? (
            <p>Aún no tienes fuentes de ingreso. Agrega la primera, por ejemplo tu salario.</p>
          ) : (
            <ul className={styles.list}>
              {sources.map((source) => (
                <li key={source.id}>
                  <IncomeSourceCard
                    source={source}
                    onUpdate={handleUpdate}
                    onDelete={handleDelete}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

export default IncomeSourcesPage;
