import { useEffect, useState } from 'react';

import Alert from '../components/Alert/Alert.jsx';
import Button from '../components/Button/Button.jsx';
import Card from '../components/Card/Card.jsx';
import DownloadLink from '../components/DownloadLink/DownloadLink.jsx';
import MonthPicker from '../components/MonthPicker/MonthPicker.jsx';
import TransactionForm from '../components/TransactionForm/TransactionForm.jsx';
import TransactionItem from '../components/TransactionItem/TransactionItem.jsx';
import { getCategories } from '../services/categories.js';
import { getIncomeSources } from '../services/incomeSources.js';
import {
  createTransaction,
  deleteTransaction,
  getExportUrl,
  getTransactions,
  updateTransaction,
} from '../services/transactions.js';
import { formatMonth, getMonth, getToday } from '../utils/dates.js';
import styles from './ListPage.module.css';

// Del más reciente al más antiguo; en el mismo día, primero el último que se registró
function sortTransactions(transactions) {
  return [...transactions].sort(
    (a, b) =>
      b.transaction_date.localeCompare(a.transaction_date) ||
      b.created_at.localeCompare(a.created_at),
  );
}

function TransactionsPage() {
  const [month, setMonth] = useState(() => getMonth(getToday()));
  const [transactions, setTransactions] = useState(null); // null: todavía no han llegado
  const [listError, setListError] = useState('');

  // Opciones del formulario: { sources, categories }
  const [options, setOptions] = useState(null);
  const [optionsError, setOptionsError] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const error = listError || optionsError;

  // Las fuentes y categorías se piden una sola vez, al abrir la pantalla
  useEffect(() => {
    let isCancelled = false;

    async function loadOptions() {
      try {
        // Promise.all hace las dos peticiones al tiempo y espera a que lleguen ambas
        const [sources, categories] = await Promise.all([getIncomeSources(), getCategories()]);
        if (!isCancelled) setOptions({ sources, categories });
      } catch (err) {
        if (!isCancelled) setOptionsError(err.message);
      }
    }

    loadOptions();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Los movimientos se piden de nuevo cada vez que cambia el mes
  useEffect(() => {
    let isCancelled = false;

    async function loadTransactions() {
      try {
        const data = await getTransactions(month);
        if (!isCancelled) setTransactions(data);
      } catch (err) {
        if (!isCancelled) setListError(err.message);
      }
    }

    loadTransactions();

    // Si el mes cambia antes de que llegue la respuesta, la anterior se ignora
    return () => {
      isCancelled = true;
    };
  }, [month]);

  function changeMonth(newMonth) {
    setTransactions(null);
    setListError('');
    setSuccessMessage('');
    setMonth(newMonth);
  }

  function openForm() {
    setSuccessMessage('');
    setIsFormOpen(true);
  }

  // Pone el movimiento guardado en la lista, en lugar de su versión anterior si la había.
  // Si es de otro mes, no va en esta lista: el mensaje dice dónde quedó
  function showSaved(saved) {
    const savedMonth = getMonth(saved.transaction_date);
    const isSameMonth = savedMonth === month;

    setSuccessMessage(
      isSameMonth ? '' : `El movimiento quedó guardado en ${formatMonth(savedMonth)}.`,
    );
    setTransactions((current) => {
      // Todavía cargando: la respuesta de la API ya lo traerá
      if (current === null) return null;

      const others = current.filter((transaction) => transaction.id !== saved.id);
      return isSameMonth ? sortTransactions([...others, saved]) : others;
    });
  }

  async function handleCreate(values) {
    showSaved(await createTransaction(values));
    setIsFormOpen(false);
  }

  async function handleUpdate(id, changes) {
    showSaved(await updateTransaction(id, changes));
  }

  async function handleDelete(id) {
    await deleteTransaction(id);

    setSuccessMessage('');
    // "?.": la lista puede ser null si el mes cambió mientras se eliminaba
    setTransactions((current) => current?.filter((transaction) => transaction.id !== id) ?? null);
  }

  function renderTransactions() {
    if (error) return null;
    if (!transactions || !options) return <p role="status">Cargando…</p>;
    if (transactions.length === 0) return <p>No hay movimientos en este mes.</p>;

    return (
      <>
        <Card>
          <ul className={styles.rows}>
            {transactions.map((transaction) => (
              <li key={transaction.id}>
                <TransactionItem
                  transaction={transaction}
                  sources={options.sources}
                  categories={options.categories}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              </li>
            ))}
          </ul>
        </Card>
        <DownloadLink href={getExportUrl(month)}>Exportar a CSV</DownloadLink>
      </>
    );
  }

  return (
    <div className={styles.page}>
      <h1>Movimientos</h1>

      {options && isFormOpen && (
        <Card>
          <TransactionForm
            sources={options.sources}
            categories={options.categories}
            onSubmit={handleCreate}
            onCancel={() => setIsFormOpen(false)}
          />
        </Card>
      )}
      {options && !isFormOpen && <Button onClick={openForm}>Agregar movimiento</Button>}

      {error && <Alert>{error}</Alert>}
      {successMessage && <Alert variant="success">{successMessage}</Alert>}

      <section className={styles.group}>
        <MonthPicker month={month} onChange={changeMonth} />
        {renderTransactions()}
      </section>
    </div>
  );
}

export default TransactionsPage;
