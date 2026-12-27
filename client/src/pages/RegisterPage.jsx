import { Link } from 'react-router';

function RegisterPage() {
  return (
    <main>
      <h1>Crear cuenta</h1>
      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </main>
  );
}

export default RegisterPage;
