import { useState } from 'react';

import { GROUP_LABELS } from '../../constants/categories.js';
import ItemForm from '../ItemForm/ItemForm.jsx';
import TextField from '../TextField/TextField.jsx';
import styles from './GoalsForm.module.css';

function getTotal(percentages) {
  return Object.values(percentages).reduce((sum, value) => sum + Number(value), 0);
}

// Dice cuánto falta o sobra para llegar a 100
function getTotalText(total) {
  if (total === 100) return 'Total: 100 %';
  if (total < 100) return `Total: ${total} %. Te falta repartir ${100 - total} %.`;
  return `Total: ${total} %. Te pasaste por ${total - 100} %.`;
}

// Formulario para repartir los ingresos entre los tres grupos.
// initialGoals: porcentajes actuales, ej: { needs: 50, wants: 30, savings: 20 }
// onSubmit: función async que recibe { needs_pct, wants_pct, savings_pct } y los guarda
// onCancel: función que cierra el formulario
function GoalsForm({ initialGoals, onSubmit, onCancel }) {
  // Aquí los campos sí van en el estado, para calcular el total mientras se escribe
  const [percentages, setPercentages] = useState(initialGoals);
  const total = getTotal(percentages);

  function handleChange(event) {
    const { name, value } = event.target;
    setPercentages((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit() {
    // ItemForm muestra el mensaje de este error, igual que los de la API
    if (total !== 100) throw new Error('Los tres porcentajes deben sumar 100');

    await onSubmit({
      needs_pct: Number(percentages.needs),
      wants_pct: Number(percentages.wants),
      savings_pct: Number(percentages.savings),
    });
  }

  return (
    <ItemForm title="Cambiar metas" onSubmit={handleSubmit} onCancel={onCancel}>
      <p>Reparte tus ingresos entre los tres grupos. Aplica para todos los meses.</p>
      {Object.entries(GROUP_LABELS).map(([group, label]) => (
        <TextField
          key={group}
          label={`${label} (%)`}
          type="number"
          name={group}
          value={percentages[group]}
          onChange={handleChange}
          min={0}
          max={100}
          step={1}
          inputMode="numeric"
          required
        />
      ))}
      <p role="status" className={total === 100 ? styles.complete : styles.incomplete}>
        {getTotalText(total)}
      </p>
    </ItemForm>
  );
}

export default GoalsForm;
