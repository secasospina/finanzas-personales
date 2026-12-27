import { Link } from 'react-router';

import Button from '../components/Button/Button.jsx';
import TextField from '../components/TextField/TextField.jsx';
import styles from './AuthForm.module.css';

function RegisterPage() {
  // Evita que el navegador recargue la página. En el paso 3 se conecta con la API
  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <>
      <h1>Crear cuenta</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <TextField label="Nombre" name="name" autoComplete="name" required />
        <TextField label="Correo" type="email" name="email" autoComplete="email" required />
        <TextField
          label="Contraseña"
          type="password"
          name="password"
          autoComplete="new-password"
          required
        />
        <Button type="submit">Crear cuenta</Button>
      </form>
      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </>
  );
}

export default RegisterPage;
