import { FREQUENCY_LABELS, TYPE_LABELS } from '../../constants/incomeSources.js';
import IncomeSourceForm from '../IncomeSourceForm/IncomeSourceForm.jsx';
import ItemCard from '../ItemCard/ItemCard.jsx';

// Tarjeta de una fuente de ingreso
function IncomeSourceCard({ source, onUpdate, onDelete }) {
  return (
    <ItemCard
      item={source}
      details={`${TYPE_LABELS[source.type]} · ${FREQUENCY_LABELS[source.frequency]}`}
      deleteQuestion="¿Eliminar esta fuente?"
      renderForm={(formProps) => <IncomeSourceForm source={source} {...formProps} />}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />
  );
}

export default IncomeSourceCard;
