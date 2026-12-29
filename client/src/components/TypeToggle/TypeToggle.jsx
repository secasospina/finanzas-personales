import { TRANSACTION_TYPE_LABELS } from '../../constants/transactions.js';
import styles from './TypeToggle.module.css';

// Selector de gasto o ingreso. Por dentro son botones de radio: solo se elige uno
function TypeToggle({ value, onChange }) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>Tipo</legend>
      {Object.entries(TRANSACTION_TYPE_LABELS).map(([type, label]) => (
        <label key={type} className={styles.option}>
          <input
            type="radio"
            name="type"
            value={type}
            checked={value === type}
            onChange={() => onChange(type)}
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

export default TypeToggle;
