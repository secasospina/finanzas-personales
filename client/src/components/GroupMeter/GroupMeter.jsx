import { GROUP_LABELS } from '../../constants/categories.js';
import { formatMoney, formatPercent } from '../../utils/money.js';
import styles from './GroupMeter.module.css';

// Frase que explica cómo va el grupo frente a su meta.
// En necesidades y gustos la meta es un tope; en ahorro es un mínimo por alcanzar
function getStatusText({ group, goal_amount: goalAmount, remaining }) {
  if (goalAmount === 0) return 'Sin meta para este grupo';

  if (group === 'savings') {
    return remaining > 0
      ? `Te faltan ${formatMoney(remaining)} para tu meta`
      : '¡Cumpliste tu meta!';
  }

  if (remaining < 0) return `Te pasaste por ${formatMoney(-remaining)}`;
  if (remaining === 0) return 'Llegaste justo a tu tope';
  return `${formatMoney(remaining)} por debajo de tu tope`;
}

// Barra de un grupo: cuánto se ha usado de su meta
function GroupMeter({ data }) {
  const { group, spent, spent_pct: spentPct, goal_pct: goalPct, goal_amount: goalAmount } = data;

  const isOverLimit = group !== 'savings' && goalAmount > 0 && spent > goalAmount;

  // La barra llega máximo al 100 %, aunque el gasto pase de la meta
  const fillPct = goalAmount > 0 ? Math.min((spent / goalAmount) * 100, 100) : 0;

  return (
    <div className={`${styles.meter} ${styles[group]}`}>
      <div className={styles.header}>
        <h3>{GROUP_LABELS[group]}</h3>
        <p className={styles.amount}>
          {formatMoney(spent)}
          <span className={styles.muted}> de {formatMoney(goalAmount)}</span>
        </p>
      </div>

      {/* aria-hidden: el texto ya dice lo mismo a los lectores de pantalla */}
      <div className={styles.track} aria-hidden="true">
        <div
          className={`${styles.fill} ${isOverLimit ? styles.over : ''}`}
          style={{ width: `${fillPct}%` }}
        />
      </div>

      <div className={styles.footer}>
        <p className={isOverLimit ? styles.overText : ''}>{getStatusText(data)}</p>
        <p className={styles.muted}>
          {formatPercent(spentPct)} de tus ingresos · Meta: {formatPercent(goalPct)}
        </p>
      </div>
    </div>
  );
}

export default GroupMeter;
