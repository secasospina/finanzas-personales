import { useId } from 'react';

// Comparte los estilos de TextField para que todos los campos se vean igual
import styles from '../TextField/TextField.module.css';

function renderOptions(options) {
  return Object.entries(options).map(([value, text]) => (
    <option key={value} value={value}>
      {text}
    </option>
  ));
}

// Lista desplegable con etiqueta. Recibe las opciones de una de estas dos formas:
// options: objeto { valor: 'Texto visible' }, ej: { monthly: 'Mensual' }
// groups: opciones separadas por títulos, ej: { Gustos: { id1: 'Ropa' } }
function SelectField({ label, options = {}, groups = {}, defaultValue = '', ...props }) {
  const id = useId();

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select id={id} className={styles.input} defaultValue={defaultValue} {...props}>
        {/* Opción inicial: con "required", obliga a elegir una */}
        <option value="" disabled>
          Selecciona una opción
        </option>
        {renderOptions(options)}
        {Object.entries(groups).map(([groupLabel, groupOptions]) => (
          <optgroup key={groupLabel} label={groupLabel}>
            {renderOptions(groupOptions)}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

export default SelectField;
