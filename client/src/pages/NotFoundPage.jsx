import { Link } from 'react-router';

function NotFoundPage() {
  return (
    <>
      <h1>Página no encontrada</h1>
      <p>
        <Link to="/resumen">Volver al resumen</Link>
      </p>
    </>
  );
}

export default NotFoundPage;
