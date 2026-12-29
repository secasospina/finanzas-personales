import styles from './Button.module.css';

// variant: "primary" (acción principal), "secondary" (acciones de apoyo),
// "danger" (acciones que no se pueden deshacer) o "text" (acciones discretas, sin fondo)
function Button({ variant = 'primary', type = 'button', ...props }) {
  return <button type={type} className={`${styles.button} ${styles[variant]}`} {...props} />;
}

export default Button;
