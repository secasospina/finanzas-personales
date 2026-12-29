import { useState } from 'react';
import { Link } from 'react-router';

import { GROUP_LABELS } from '../../constants/categories.js';
import { getToday } from '../../utils/dates.js';
import { formatNumber, parseAmount } from '../../utils/money.js';
import AmountField from '../AmountField/AmountField.jsx';
import ItemForm from '../ItemForm/ItemForm.jsx';
import SelectField from '../SelectField/SelectField.jsx';
import TextField from '../TextField/TextField.jsx';
import TypeToggle from '../TypeToggle/TypeToggle.jsx';

// Convierte una lista en opciones de SelectField: { id: nombre }.
// Solo incluye las activas y la que ya tiene el movimiento, aunque esté inactiva
function toOptions(items, selectedId) {
  const availableItems = items
    .filter((item) => item.is_active || item.id === selectedId)
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  return Object.fromEntries(availableItems.map((item) => [item.id, item.name]));
}

// Categorías separadas por grupo: { Necesidades: { id: nombre }, ... }
function toCategoryGroups(categories, selectedId) {
  const groups = Object.entries(GROUP_LABELS).map(([group, label]) => [
    label,
    toOptions(
      categories.filter((category) => category.budget_group === group),
      selectedId,
    ),
  ]);

  return Object.fromEntries(groups.filter(([, options]) => Object.keys(options).length > 0));
}

// transaction: movimiento que se va a editar; sin él, el formulario crea uno nuevo
// onSubmit: función async que recibe el movimiento y lo guarda
// onCancel: función que cierra el formulario
function TransactionForm({ transaction, sources, categories, onSubmit, onCancel }) {
  const [type, setType] = useState(transaction?.type ?? 'expense');

  const sourceOptions = toOptions(sources, transaction?.income_source_id);
  const categoryGroups = toCategoryGroups(categories, transaction?.category_id);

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
          defaultValue={transaction?.category_id ?? ''}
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
        defaultValue={transaction?.income_source_id ?? ''}
        required
      />
    );
  }

  return (
    <ItemForm
      title={transaction ? 'Editar movimiento' : 'Nuevo movimiento'}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <TypeToggle value={type} onChange={setType} />
      <AmountField
        label="Monto en pesos"
        name="amount"
        defaultValue={transaction && formatNumber(transaction.amount)}
        autoFocus
        required
      />
      {renderReferenceField()}
      <TextField
        label="Fecha"
        type="date"
        name="transaction_date"
        defaultValue={transaction?.transaction_date ?? getToday()}
        required
      />
      <TextField
        label="Nota (opcional)"
        name="note"
        defaultValue={transaction?.note ?? ''}
        maxLength={255}
        autoComplete="off"
      />
    </ItemForm>
  );
}

export default TransactionForm;
