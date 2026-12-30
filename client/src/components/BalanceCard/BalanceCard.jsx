import { getMonth, getToday } from '../../utils/dates.js';
import { formatMoney } from '../../utils/money.js';
import styles from './BalanceCard.module.css';

// Cuánto queda en el mes y de dónde sale ese número
function BalanceCard({ summary }) {
  // Los meses en formato 'AAAA-MM' se pueden comparar como texto
  const isPastMonth = summary.month < getMonth(getToday());

  return (
    <div className={styles.card}>
      <p>{isPastMonth ? 'Te quedó' : 'Te queda'}</p>
      <p className={styles.available}>{formatMoney(summary.available)}</p>

      {/* dl: lista de pares, cada concepto (dt) con su valor (dd) */}
      <dl className={styles.details}>
        <div>
          <dt>Saldo anterior</dt>
          <dd>{formatMoney(summary.previous_balance)}</dd>
        </div>
        <div>
          <dt>Ingresos</dt>
          <dd>+&nbsp;{formatMoney(summary.income_total)}</dd>
        </div>
        <div>
          <dt>Gastos</dt>
          <dd>−&nbsp;{formatMoney(summary.expense_total)}</dd>
        </div>
      </dl>
    </div>
  );
}

export default BalanceCard;
