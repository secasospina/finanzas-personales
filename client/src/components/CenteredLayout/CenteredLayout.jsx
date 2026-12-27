import { Outlet } from 'react-router';

import Card from '../Card/Card.jsx';
import styles from './CenteredLayout.module.css';

// Estructura de las pantallas sin menú: una tarjeta centrada
function CenteredLayout() {
  return (
    <main className={styles.container}>
      <div className={styles.content}>
        <Card>
          <Outlet />
        </Card>
      </div>
    </main>
  );
}

export default CenteredLayout;
