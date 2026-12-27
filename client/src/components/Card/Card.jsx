import styles from './Card.module.css';

// Recuadro blanco que agrupa contenido relacionado
function Card({ children }) {
  return <div className={styles.card}>{children}</div>;
}

export default Card;
