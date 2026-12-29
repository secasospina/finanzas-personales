import { formatDay } from '../../utils/dates.js';
import { formatMoney } from '../../utils/money.js';
import styles from './TransactionItem.module.css';

// Fila de un movimiento: nombre, fecha, nota y monto con su signo
function TransactionItem({ transaction }) {
  const isIncome = transaction.type === 'income';

  return (
    <div className={styles.item}>
      <div className={styles.info}>
        <p className={styles.name}>
          {isIncome ? transaction.income_source_name : transaction.category_name}
        </p>
        <p className={styles.details}>
          {formatDay(transaction.transaction_date)}
          {transaction.note && ` · ${transaction.note}`}
        </p>
      </div>
      <p className={isIncome ? styles.income : styles.expense}>
        {isIncome ? '+' : '−'}&nbsp;{formatMoney(transaction.amount)}
      </p>
    </div>
  );
}

export default TransactionItem;
