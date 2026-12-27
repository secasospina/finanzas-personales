import { NavLink } from 'react-router';

import styles from './NavBar.module.css';

const LINKS = [
  { to: '/resumen', label: 'Resumen' },
  { to: '/movimientos', label: 'Movimientos' },
  { to: '/fuentes', label: 'Fuentes' },
  { to: '/categorias', label: 'Categorías' },
];

function NavBar() {
  return (
    <nav className={styles.nav} aria-label="Menú principal">
      {LINKS.map(({ to, label }) => (
        // NavLink agrega aria-current="page" al enlace de la pantalla actual
        <NavLink key={to} to={to} className={styles.link}>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default NavBar;
