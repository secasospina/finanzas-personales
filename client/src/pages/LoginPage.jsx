import { Link } from 'react-router';

function LoginPage() {
  return (
    <main>
      <h1>Iniciar sesión</h1>
      <p>
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </main>
  );
}

export default LoginPage;
