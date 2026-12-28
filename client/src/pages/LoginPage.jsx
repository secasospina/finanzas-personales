import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';

import Alert from '../components/Alert/Alert.jsx';
import Button from '../components/Button/Button.jsx';
import TextField from '../components/TextField/TextField.jsx';
import { useAuth } from '../context/AuthContext.js';
import styles from './AuthForm.module.css';

function LoginPage() {
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // Correo de la cuenta recién creada, si el usuario viene del registro
  const { state } = useLocation();
  const registeredEmail = state?.registeredEmail;

  async function handleSubmit(event) {
    event.preventDefault(); // evita que el navegador recargue la página

    // Lee los campos por su "name": { email, password }
    const credentials = Object.fromEntries(new FormData(event.currentTarget));

    setError('');
    setIsSubmitting(true);

    try {
      await login(credentials);
      navigate('/resumen', { replace: true });
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <h1>Iniciar sesión</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <Alert>{error}</Alert>}
        {registeredEmail && !error && (
          <Alert variant="success">Tu cuenta quedó creada. Ya puedes iniciar sesión.</Alert>
        )}
        <TextField
          label="Correo"
          type="email"
          name="email"
          autoComplete="email"
          defaultValue={registeredEmail}
          required
        />
        <TextField
          label="Contraseña"
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </>
  );
}

export default LoginPage;
