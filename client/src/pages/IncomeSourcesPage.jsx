import { useEffect, useState } from 'react';

import Alert from '../components/Alert/Alert.jsx';
import Button from '../components/Button/Button.jsx';
import Card from '../components/Card/Card.jsx';
import IncomeSourceForm from '../components/IncomeSourceForm/IncomeSourceForm.jsx';
import { FREQUENCY_LABELS, TYPE_LABELS } from '../constants/incomeSources.js';
import { createIncomeSource, getIncomeSources } from '../services/incomeSources.js';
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
                  <Card>
                    <p className={styles.name}>{source.name}</p>
                    <p className={styles.details}>
                      {TYPE_LABELS[source.type]} · {FREQUENCY_LABELS[source.frequency]}
                    </p>
                  </Card>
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
