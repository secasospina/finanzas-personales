import { addMonths, formatMonth } from '../../utils/dates.js';
import styles from './MonthPicker.module.css';

// Título del mes con flechas para ir al anterior o al siguiente
function MonthPicker({ month, onChange }) {
  return (
    <div className={styles.picker}>
      <button
        type="button"
        className={styles.arrow}
        aria-label="Mes anterior"
        onClick={() => onChange(addMonths(month, -1))}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 6-6 6 6 6" />
        </svg>
      </button>

      {/* aria-live: el lector de pantalla anuncia el mes cuando cambia */}
      <h2 className={styles.month} aria-live="polite">
        {formatMonth(month)}
      </h2>

      <button
        type="button"
        className={styles.arrow}
        aria-label="Mes siguiente"
        onClick={() => onChange(addMonths(month, 1))}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </button>
    </div>
  );
}

export default MonthPicker;
