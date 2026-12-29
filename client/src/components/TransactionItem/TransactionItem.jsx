import { useState } from 'react';

import { formatDay } from '../../utils/dates.js';
import { formatMoney } from '../../utils/money.js';
import Alert from '../Alert/Alert.jsx';
import Button from '../Button/Button.jsx';
import DeleteConfirmation from '../DeleteConfirmation/DeleteConfirmation.jsx';
import TransactionForm from '../TransactionForm/TransactionForm.jsx';
import styles from './TransactionItem.module.css';

// Fila de un movimiento. Al tocarla, muestra las opciones de editar y eliminar.
// sources y categories: opciones del formulario de edición
// onUpdate(id, cambios) y onDelete(id): funciones async que guardan en la API
function TransactionItem({ transaction, sources, categories, onUpdate, onDelete }) {
  // Qué muestra: "closed" (solo la fila), "open" (opciones), "edit" o "delete"
  const [mode, setMode] = useState('closed');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isIncome = transaction.type === 'income';

  // El formulario muestra sus propios errores
  async function handleEdit(values) {
    await onUpdate(transaction.id, values);
    setMode('closed');
  }

  async function handleDelete() {
    setError('');
    setIsSubmitting(true);

    try {
      await onDelete(transaction.id); // si sale bien, la fila desaparece de la lista
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
      setMode('open');
    }
  }

  function toggleOptions() {
    setError('');
    setMode((current) => (current === 'closed' ? 'open' : 'closed'));
  }

  if (mode === 'edit') {
    return (
      <TransactionForm
        transaction={transaction}
        sources={sources}
        categories={categories}
        onSubmit={handleEdit}
        onCancel={() => setMode('open')}
      />
    );
  }

  return (
    <div className={styles.item}>
      <button
        type="button"
        className={styles.row}
        aria-expanded={mode !== 'closed'}
        onClick={toggleOptions}
        disabled={isSubmitting}
      >
        <span className={styles.info}>
          <span className={styles.name}>
            {isIncome ? transaction.income_source_name : transaction.category_name}
          </span>
          <span className={styles.details}>
            {formatDay(transaction.transaction_date)}
            {transaction.note && ` · ${transaction.note}`}
          </span>
        </span>
        <span className={isIncome ? styles.income : styles.expense}>
          {isIncome ? '+' : '−'}&nbsp;{formatMoney(transaction.amount)}
        </span>
      </button>

      {error && <Alert>{error}</Alert>}

      {mode === 'open' && (
        <div className={styles.actions}>
          <Button variant="text" onClick={() => setMode('edit')}>
            Editar
          </Button>
          <Button variant="text" onClick={() => setMode('delete')}>
            Eliminar
          </Button>
        </div>
      )}

      {mode === 'delete' && (
        <DeleteConfirmation
          question="¿Eliminar este movimiento?"
          onConfirm={handleDelete}
          onCancel={() => setMode('open')}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}

export default TransactionItem;
