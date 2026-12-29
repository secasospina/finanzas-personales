import Button from '../Button/Button.jsx';
import styles from './DeleteConfirmation.module.css';

// Pregunta antes de eliminar. El foco empieza en "Cancelar", la opción segura
function DeleteConfirmation({ question, onConfirm, onCancel, isSubmitting }) {
  return (
    <div className={styles.confirmation}>
      <p>{question} No se puede deshacer.</p>
      <div className={styles.actions}>
        <Button variant="danger" onClick={onConfirm} disabled={isSubmitting}>
          {isSubmitting ? 'Eliminando…' : 'Sí, eliminar'}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting} autoFocus>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

export default DeleteConfirmation;
