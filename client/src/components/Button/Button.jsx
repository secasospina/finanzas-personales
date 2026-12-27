import styles from './Button.module.css';

// variant: "primary" (acción principal) o "secondary" (acciones de apoyo)
function Button({ variant = 'primary', type = 'button', ...props }) {
  return <button type={type} className={`${styles.button} ${styles[variant]}`} {...props} />;
}

export default Button;
