import styles from './Alert.module.css';

// Mensaje para el usuario. variant: "error" o "success"
function Alert({ variant = 'error', children }) {
  // role hace que los lectores de pantalla anuncien el mensaje
  return (
    <p role={variant === 'error' ? 'alert' : 'status'} className={`${styles.alert} ${styles[variant]}`}>
      {children}
    </p>
  );
}

export default Alert;
