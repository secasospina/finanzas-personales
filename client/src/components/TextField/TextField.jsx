import { useId } from 'react';

import styles from './TextField.module.css';

// Campo de formulario: etiqueta + input + mensaje de error (opcional)
function TextField({ label, error, ...props }) {
  // Identificador único para conectar la etiqueta y el error con el input
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

export default TextField;
