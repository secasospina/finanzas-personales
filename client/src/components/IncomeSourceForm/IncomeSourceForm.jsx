import { useState } from 'react';

import { FREQUENCY_LABELS, TYPE_LABELS } from '../../constants/incomeSources.js';
import Alert from '../Alert/Alert.jsx';
import Button from '../Button/Button.jsx';
import SelectField from '../SelectField/SelectField.jsx';
import TextField from '../TextField/TextField.jsx';
import styles from './IncomeSourceForm.module.css';

// source: fuente que se va a editar; sin ella, el formulario crea una nueva
// onSubmit: función async que recibe { name, type, frequency } y guarda la fuente
// onCancel: función que cierra el formulario
function IncomeSourceForm({ source, onSubmit, onCancel }) {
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
      <h2>{source ? 'Editar fuente' : 'Nueva fuente'}</h2>
      {error && <Alert>{error}</Alert>}
      <TextField
        label="Nombre"
        name="name"
        defaultValue={source?.name}
        maxLength={100}
        autoComplete="off"
        autoFocus
        required
      />
      <SelectField
        label="Tipo"
        name="type"
        options={TYPE_LABELS}
        defaultValue={source?.type}
        required
      />
      <SelectField
        label="Frecuencia de pago"
        name="frequency"
        options={FREQUENCY_LABELS}
        defaultValue={source?.frequency}
        required
      />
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
