import { useState } from 'react';

import { FREQUENCY_LABELS, TYPE_LABELS } from '../../constants/incomeSources.js';
import Alert from '../Alert/Alert.jsx';
import Button from '../Button/Button.jsx';
import SelectField from '../SelectField/SelectField.jsx';
import TextField from '../TextField/TextField.jsx';
import styles from './IncomeSourceForm.module.css';

// onSubmit: función async que recibe { name, type, frequency } y guarda la fuente
// onCancel: función que cierra el formulario
function IncomeSourceForm({ onSubmit, onCancel }) {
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
      <h2>Nueva fuente</h2>
      {error && <Alert>{error}</Alert>}
      <TextField label="Nombre" name="name" maxLength={100} autoComplete="off" autoFocus required />
      <SelectField label="Tipo" name="type" options={TYPE_LABELS} required />
      <SelectField label="Frecuencia de pago" name="frequency" options={FREQUENCY_LABELS} required />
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

export default IncomeSourceForm;
