import { Link } from 'react-router';

function NotFoundPage() {
  return (
    <main>
      <h1>Página no encontrada</h1>
      <p>
        <Link to="/resumen">Volver al resumen</Link>
      </p>
    </main>
  );
}

export default NotFoundPage;
