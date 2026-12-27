import { Link, useLocation } from 'react-router';

import Alert from '../components/Alert/Alert.jsx';
import Button from '../components/Button/Button.jsx';
import TextField from '../components/TextField/TextField.jsx';
import styles from './AuthForm.module.css';

function LoginPage() {
  // Correo de la cuenta recién creada, si el usuario viene del registro
  const { state } = useLocation();
  const registeredEmail = state?.registeredEmail;

  // Evita que el navegador recargue la página. En el paso 3B se conecta con la API
  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <>
      <h1>Iniciar sesión</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        {registeredEmail && (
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
        <Button type="submit">Entrar</Button>
      </form>
      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </>
  );
}

export default LoginPage;
