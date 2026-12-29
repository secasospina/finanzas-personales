import { useState } from 'react';

import { FREQUENCY_LABELS, TYPE_LABELS } from '../../constants/incomeSources.js';
import Alert from '../Alert/Alert.jsx';
import Button from '../Button/Button.jsx';
import Card from '../Card/Card.jsx';
import IncomeSourceForm from '../IncomeSourceForm/IncomeSourceForm.jsx';
import styles from './IncomeSourceCard.module.css';

// Tarjeta de una fuente, con sus acciones.
// onUpdate(id, cambios) y onDelete(id): funciones async que guardan en la API
function IncomeSourceCard({ source, onUpdate, onDelete }) {
  // Qué muestra la tarjeta: "view" (datos), "edit" (formulario) o "delete" (confirmación)
  const [mode, setMode] = useState('view');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function changeMode(newMode) {
    setError('');
    setMode(newMode);
  }

  // El formulario muestra sus propios errores
  async function handleEdit(values) {
    await onUpdate(source.id, values);
    changeMode('view');
  }

  async function handleToggleActive() {
    setError('');
    setIsSubmitting(true);

    try {
      await onUpdate(source.id, { is_active: !source.is_active });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    setError('');
    setIsSubmitting(true);

    try {
      await onDelete(source.id); // si sale bien, la tarjeta desaparece de la lista
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
      setMode('view');
    }
  }

  if (mode === 'edit') {
    return (
      <Card>
        <IncomeSourceForm
          source={source}
          onSubmit={handleEdit}
          onCancel={() => changeMode('view')}
        />
      </Card>
    );
  }

  return (
    <Card>
      <div className={styles.content}>
        {error && <Alert>{error}</Alert>}

        <div>
          <p className={styles.name}>{source.name}</p>
          <p className={styles.details}>
            {TYPE_LABELS[source.type]} · {FREQUENCY_LABELS[source.frequency]}
            {!source.is_active && <span className={styles.badge}>Inactiva</span>}
          </p>
        </div>

        {mode === 'delete' ? (
          <div className={styles.confirmation}>
            <p>¿Eliminar esta fuente? No se puede deshacer.</p>
            <div className={styles.confirmationActions}>
              <Button variant="danger" onClick={handleDelete} disabled={isSubmitting}>
                {isSubmitting ? 'Eliminando…' : 'Sí, eliminar'}
              </Button>
              <Button
                variant="secondary"
                onClick={() => changeMode('view')}
                disabled={isSubmitting}
                autoFocus
              >
                Cancelar
              </Button>
            </div>
          </div>
        ) : (
          <div className={styles.actions}>
            <Button variant="text" onClick={() => changeMode('edit')} disabled={isSubmitting}>
              Editar
            </Button>
            <Button variant="text" onClick={handleToggleActive} disabled={isSubmitting}>
              {source.is_active ? 'Desactivar' : 'Activar'}
            </Button>
            <Button variant="text" onClick={() => changeMode('delete')} disabled={isSubmitting}>
              Eliminar
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

export default IncomeSourceCard;
