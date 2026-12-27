import { Link } from 'react-router';

import Button from '../components/Button/Button.jsx';
import TextField from '../components/TextField/TextField.jsx';
import styles from './AuthForm.module.css';

function LoginPage() {
  // Evita que el navegador recargue la página. En el paso 3 se conecta con la API
  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <>
      <h1>Iniciar sesión</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <TextField label="Correo" type="email" name="email" autoComplete="email" required />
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
