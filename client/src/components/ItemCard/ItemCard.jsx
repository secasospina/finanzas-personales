import { useState } from 'react';

import Alert from '../Alert/Alert.jsx';
import Button from '../Button/Button.jsx';
import Card from '../Card/Card.jsx';
import styles from './ItemCard.module.css';

// Tarjeta con acciones que comparten las fuentes y las categorías.
// item: el elemento que muestra (usa id, name e is_active)
// details: texto debajo del nombre
// deleteQuestion: pregunta antes de eliminar
// renderForm: función que recibe { onSubmit, onCancel } y devuelve el formulario de edición
// onUpdate(id, cambios) y onDelete(id): funciones async que guardan en la API
function ItemCard({ item, details, deleteQuestion, renderForm, onUpdate, onDelete }) {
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
    await onUpdate(item.id, values);
    changeMode('view');
  }

  async function handleToggleActive() {
    setError('');
    setIsSubmitting(true);

    try {
      await onUpdate(item.id, { is_active: !item.is_active });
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
      await onDelete(item.id); // si sale bien, la tarjeta desaparece de la lista
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
      setMode('view');
    }
  }

  if (mode === 'edit') {
    return (
      <Card>{renderForm({ onSubmit: handleEdit, onCancel: () => changeMode('view') })}</Card>
    );
  }

  return (
    <Card>
      <div className={styles.content}>
        {error && <Alert>{error}</Alert>}

        <div>
          <p className={styles.name}>{item.name}</p>
          <p className={styles.details}>
            {details}
            {!item.is_active && <span className={styles.badge}>Inactiva</span>}
          </p>
        </div>

        {mode === 'delete' ? (
          <div className={styles.confirmation}>
            <p>{deleteQuestion} No se puede deshacer.</p>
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
              {item.is_active ? 'Desactivar' : 'Activar'}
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

export default ItemCard;
