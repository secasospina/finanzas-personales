import { useState } from 'react';

import TextField from '../TextField/TextField.jsx';
import styles from './PasswordField.module.css';

// Campo de contraseña con un ojo para mostrarla u ocultarla
function PasswordField(props) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      // Evita que el celular corrija o ponga mayúsculas cuando está visible
      autoCapitalize="none"
      spellCheck={false}
      endContent={
        <button
          type="button"
          className={styles.toggle}
          aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          onClick={() => setIsVisible((current) => !current)}
        >
          {/* Ojo; con la contraseña visible se le agrega la línea */}
          <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
            <path d="M2 12c2.5-4.5 6-6.5 10-6.5s7.5 2 10 6.5c-2.5 4.5-6 6.5-10 6.5S4.5 16.5 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {isVisible && <path d="M4 20 20 4" />}
          </svg>
        </button>
      }
    />
  );
}

export default PasswordField;
