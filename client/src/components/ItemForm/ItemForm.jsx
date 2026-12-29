import { useState } from 'react';

import Alert from '../Alert/Alert.jsx';
import Button from '../Button/Button.jsx';
import styles from './ItemForm.module.css';

// Formulario con título, errores y botones que comparten fuentes, categorías y movimientos.
// children: los campos
// onSubmit: función async que recibe los valores de los campos y los guarda
// onCancel: función que cierra el formulario
function ItemForm({ title, children, onSubmit, onCancel }) {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));

    setError('');
    setIsSubmitting(true);

    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2>{title}</h2>
      {error && <Alert>{error}</Alert>}
      {children}
      <div className={styles.actions}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando…' : 'Guardar'}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

export default ItemForm;
