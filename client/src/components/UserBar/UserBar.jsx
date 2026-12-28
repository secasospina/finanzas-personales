import { useState } from 'react';

import { useAuth } from '../../context/AuthContext.js';
import Alert from '../Alert/Alert.jsx';
import Button from '../Button/Button.jsx';
import styles from './UserBar.module.css';

// Nombre del usuario y botón para cerrar sesión
function UserBar() {
  const { user, logout } = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogout() {
    setError('');
    setIsSubmitting(true);

    try {
      await logout(); // sin usuario, ProtectedRoute lleva a /login
    } catch (err) {
      // Si falla, la cookie sigue activa: hay que avisarle al usuario
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <div className={styles.bar}>
      {error && <Alert>{error}</Alert>}
      <div className={styles.content}>
        <span className={styles.name}>{user.name}</span>
        <Button variant="secondary" onClick={handleLogout} disabled={isSubmitting}>
          Cerrar sesión
        </Button>
      </div>
    </div>
  );
}

export default UserBar;
