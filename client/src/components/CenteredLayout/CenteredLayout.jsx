import { Outlet } from 'react-router';

import Card from '../Card/Card.jsx';
import styles from './CenteredLayout.module.css';

// Estructura de las pantallas sin menú: una tarjeta centrada.
// Muestra su contenido (children) o, si no tiene, la pantalla de la ruta actual
function CenteredLayout({ children }) {
  return (
    <main className={styles.container}>
      <div className={styles.content}>
        <Card>{children ?? <Outlet />}</Card>
      </div>
    </main>
  );
}

export default CenteredLayout;
