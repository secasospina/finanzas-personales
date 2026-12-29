import { useId } from 'react';

import styles from './TextField.module.css';

// Campo de formulario: etiqueta + input + ayuda y error (opcionales)
// endContent: contenido dentro del campo, a la derecha (ej: el ojo de la contraseña)
function TextField({ label, hint, error, endContent, ...props }) {
  // Identificador único para conectar la etiqueta y los mensajes con el input
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.control}>
        <input
          id={id}
          className={`${styles.input} ${endContent ? styles.withEndContent : ''}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          {...props}
        />
        {endContent && <div className={styles.endContent}>{endContent}</div>}
      </div>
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
