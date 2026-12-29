import { FREQUENCY_LABELS, TYPE_LABELS } from '../../constants/incomeSources.js';
import ItemForm from '../ItemForm/ItemForm.jsx';
import SelectField from '../SelectField/SelectField.jsx';
import TextField from '../TextField/TextField.jsx';

// source: fuente que se va a editar; sin ella, el formulario crea una nueva
// onSubmit: función async que recibe { name, type, frequency } y guarda la fuente
// onCancel: función que cierra el formulario
function IncomeSourceForm({ source, onSubmit, onCancel }) {
  return (
    <ItemForm
      title={source ? 'Editar fuente' : 'Nueva fuente'}
      onSubmit={onSubmit}
      onCancel={onCancel}
    >
      <TextField
        label="Nombre"
        name="name"
        defaultValue={source?.name}
        maxLength={100}
        autoComplete="off"
        autoFocus
        required
      />
      <SelectField
        label="Tipo"
        name="type"
        options={TYPE_LABELS}
        defaultValue={source?.type}
        required
      />
      <SelectField
        label="Frecuencia de pago"
        name="frequency"
        options={FREQUENCY_LABELS}
        defaultValue={source?.frequency}
        required
      />
    </ItemForm>
  );
}

export default IncomeSourceForm;
