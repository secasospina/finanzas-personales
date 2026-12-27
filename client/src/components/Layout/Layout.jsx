import { Outlet } from 'react-router';

import NavBar from '../NavBar/NavBar.jsx';
import styles from './Layout.module.css';

// Estructura común de las pantallas internas: menú + contenido
function Layout() {
  return (
    <>
      <NavBar />
      <main className={styles.content}>
        {/* Aquí se dibuja la pantalla de la ruta actual */}
        <Outlet />
      </main>
    </>
  );
}

export default Layout;
