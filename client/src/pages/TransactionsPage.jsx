import { useEffect, useState } from 'react';

import Alert from '../components/Alert/Alert.jsx';
import Button from '../components/Button/Button.jsx';
import Card from '../components/Card/Card.jsx';
import TransactionForm from '../components/TransactionForm/TransactionForm.jsx';
import TransactionItem from '../components/TransactionItem/TransactionItem.jsx';
import { getCategories } from '../services/categories.js';
import { getIncomeSources } from '../services/incomeSources.js';
import { createTransaction, getTransactions } from '../services/transactions.js';
import { formatMonth, getMonth } from '../utils/dates.js';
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
  // { month, transactions, sources, categories }; null: todavía no han llegado
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Al abrir la pantalla, pide los movimientos y las opciones del formulario
  useEffect(() => {
    let isCancelled = false;

    async function loadData() {
      try {
        // Promise.all hace las tres peticiones al tiempo y espera a que lleguen todas
        const [{ month, transactions }, sources, categories] = await Promise.all([
          getTransactions(),
          getIncomeSources(),
          getCategories(),
        ]);
        if (!isCancelled) setData({ month, transactions, sources, categories });
      } catch (err) {
        if (!isCancelled) setError(err.message);
      }
    }

    loadData();

    return () => {
      isCancelled = true;
    };
  }, []);

  function openForm() {
    setSuccessMessage('');
    setIsFormOpen(true);
  }

  async function handleCreate(values) {
    const newTransaction = await createTransaction(values);
    const transactionMonth = getMonth(newTransaction.transaction_date);

    setIsFormOpen(false);

    // Si es de otro mes, no va en esta lista: el mensaje confirma que sí se guardó
    if (transactionMonth !== data.month) {
      setSuccessMessage(`El movimiento quedó guardado en ${formatMonth(transactionMonth)}.`);
      return;
    }

    setData((current) => ({
      ...current,
      transactions: sortTransactions([...current.transactions, newTransaction]),
    }));
  }

  return (
    <div className={styles.page}>
      <h1>Movimientos</h1>

      {error && <Alert>{error}</Alert>}
      {!data && !error && <p role="status">Cargando…</p>}

      {data && (
        <>
          {isFormOpen ? (
            <Card>
              <TransactionForm
                sources={data.sources}
                categories={data.categories}
                onSubmit={handleCreate}
                onCancel={() => setIsFormOpen(false)}
              />
            </Card>
          ) : (
            <Button onClick={openForm}>Agregar movimiento</Button>
          )}

          {successMessage && <Alert variant="success">{successMessage}</Alert>}

          <section className={styles.group}>
            <h2 className={styles.month}>{formatMonth(data.month)}</h2>
            {data.transactions.length === 0 ? (
              <p>Aún no tienes movimientos este mes.</p>
            ) : (
              <Card>
                <ul className={styles.rows}>
                  {data.transactions.map((transaction) => (
                    <li key={transaction.id}>
                      <TransactionItem transaction={transaction} />
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default TransactionsPage;
