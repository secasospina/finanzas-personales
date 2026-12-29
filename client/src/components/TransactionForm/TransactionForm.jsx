import { useState } from 'react';
import { Link } from 'react-router';

import { GROUP_LABELS } from '../../constants/categories.js';
import { getToday } from '../../utils/dates.js';
import { parseAmount } from '../../utils/money.js';
import AmountField from '../AmountField/AmountField.jsx';
import ItemForm from '../ItemForm/ItemForm.jsx';
import SelectField from '../SelectField/SelectField.jsx';
import TextField from '../TextField/TextField.jsx';
import TypeToggle from '../TypeToggle/TypeToggle.jsx';

// Convierte una lista en opciones de SelectField: { id: nombre }, solo con las activas
function toOptions(items) {
  const activeItems = items
    .filter((item) => item.is_active)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return Object.fromEntries(activeItems.map((item) => [item.id, item.name]));
}

// Categorías activas separadas por grupo: { Necesidades: { id: nombre }, ... }
function toCategoryGroups(categories) {
  const groups = Object.entries(GROUP_LABELS).map(([group, label]) => [
    label,
    toOptions(categories.filter((category) => category.budget_group === group)),
  ]);

  return Object.fromEntries(groups.filter(([, options]) => Object.keys(options).length > 0));
}

// onSubmit: función async que recibe el movimiento y lo guarda
// onCancel: función que cierra el formulario
function TransactionForm({ sources, categories, onSubmit, onCancel }) {
  const [type, setType] = useState('expense');

  const sourceOptions = toOptions(sources);
  const categoryGroups = toCategoryGroups(categories);

  // El formulario entrega el monto como texto; la API espera un número entero
  function handleSubmit(values) {
    return onSubmit({ ...values, amount: parseAmount(values.amount) });
  }

  // Un gasto lleva categoría; un ingreso, fuente
  function renderReferenceField() {
    if (type === 'expense') {
      if (Object.keys(categoryGroups).length === 0) {
        return (
          <p>
            No tienes categorías activas. Agrega o activa una en{' '}
            <Link to="/categorias">Categorías</Link>.
          </p>
        );
      }
      return (
        <SelectField
          key="category"
          label="Categoría"
          name="category_id"
          groups={categoryGroups}
          required
        />
      );
    }

    if (Object.keys(sourceOptions).length === 0) {
      return (
        <p>
          No tienes fuentes de ingreso activas. Agrega o activa una en{' '}
          <Link to="/fuentes">Fuentes</Link>.
        </p>
      );
    }
    return (
      <SelectField
        key="source"
        label="Fuente de ingreso"
        name="income_source_id"
        options={sourceOptions}
        required
      />
    );
  }

  return (
    <ItemForm title="Nuevo movimiento" onSubmit={handleSubmit} onCancel={onCancel}>
      <TypeToggle value={type} onChange={setType} />
      <AmountField label="Monto en pesos" name="amount" autoFocus required />
      {renderReferenceField()}
      <TextField
        label="Fecha"
        type="date"
        name="transaction_date"
        defaultValue={getToday()}
        required
      />
      <TextField label="Nota (opcional)" name="note" maxLength={255} autoComplete="off" />
    </ItemForm>
  );
}

export default TransactionForm;
