import { useId } from 'react';

import styles from './TextField.module.css';

// Campo de formulario: etiqueta + input + ayuda y error (opcionales)
function TextField({ label, hint, error, ...props }) {
  // Identificador único para conectar la etiqueta y los mensajes con el input
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        {...props}
      />
      {/* Si hay un error, reemplaza la ayuda */}
      {(error || hint) && (
        <p id={messageId} className={error ? styles.error : styles.hint}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

export default TextField;
