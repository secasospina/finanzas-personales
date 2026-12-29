import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import Alert from '../components/Alert/Alert.jsx';
import Button from '../components/Button/Button.jsx';
import PasswordField from '../components/PasswordField/PasswordField.jsx';
import TextField from '../components/TextField/TextField.jsx';
import { register } from '../services/auth.js';
import styles from './AuthForm.module.css';

function RegisterPage() {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault(); // evita que el navegador recargue la página

    // Lee los campos por su "name": { name, email, password }
    const values = Object.fromEntries(new FormData(event.currentTarget));

    setError('');
    setIsSubmitting(true);

    try {
      const user = await register(values);

      // Lleva al inicio de sesión y le pasa el correo de la cuenta nueva
      navigate('/login', { replace: true, state: { registeredEmail: user.email } });
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <h1>Crear cuenta</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        {error && <Alert>{error}</Alert>}
        <TextField label="Nombre" name="name" autoComplete="name" maxLength={100} required />
        <TextField label="Correo" type="email" name="email" autoComplete="email" required />
        <PasswordField
          label="Contraseña"
          hint="Mínimo 8 caracteres"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
        </Button>
      </form>
      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </>
  );
}

export default RegisterPage;
