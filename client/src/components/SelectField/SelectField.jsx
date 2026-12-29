import { useId } from 'react';

// Comparte los estilos de TextField para que todos los campos se vean igual
import styles from '../TextField/TextField.module.css';

// Lista desplegable con etiqueta.
// options: objeto { valor: 'Texto visible' }, ej: { monthly: 'Mensual' }
function SelectField({ label, options, defaultValue = '', ...props }) {
  const id = useId();

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} className={styles.input} defaultValue={defaultValue} {...props}>
        {/* Opción inicial: con "required", obliga a elegir una */}
        <option value="" disabled>
          Selecciona una opción
        </option>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

export default SelectField;
