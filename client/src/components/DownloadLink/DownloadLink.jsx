// Usa los estilos de Button para verse igual que los demás botones
import buttonStyles from '../Button/Button.module.css';
import styles from './DownloadLink.module.css';

// Enlace que descarga un archivo de la API en lugar de abrir una página.
// El navegador envía la cookie de sesión, como en cualquier otra petición
function DownloadLink({ href, children }) {
  return (
    <a
      href={href}
      download
      className={`${buttonStyles.button} ${buttonStyles.secondary} ${styles.link}`}
    >
      {children}
    </a>
  );
}

export default DownloadLink;
