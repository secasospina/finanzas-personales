import { EXPENSE_TYPE_LABELS, GROUP_LABELS } from '../../constants/categories.js';
import ItemForm from '../ItemForm/ItemForm.jsx';
import SelectField from '../SelectField/SelectField.jsx';
import TextField from '../TextField/TextField.jsx';

// category: categoría que se va a editar; sin ella, el formulario crea una nueva
// onSubmit: función async que recibe { name, budget_group, is_fixed } y guarda la categoría
// onCancel: función que cierra el formulario
function CategoryForm({ category, onSubmit, onCancel }) {
  // El formulario entrega 'true' o 'false' como texto; la API espera un booleano
  function handleSubmit(values) {
    return onSubmit({ ...values, is_fixed: values.is_fixed === 'true' });
  }

  return (
    <ItemForm
      title={category ? 'Editar categoría' : 'Nueva categoría'}
      onSubmit={handleSubmit}
      onCancel={onCancel}
    >
      <TextField
        label="Nombre"
        name="name"
        defaultValue={category?.name}
        maxLength={100}
        autoComplete="off"
        autoFocus
        required
      />
      <SelectField
        label="Grupo"
        name="budget_group"
        options={GROUP_LABELS}
        defaultValue={category?.budget_group}
        required
      />
      <SelectField
        label="Tipo de gasto"
        name="is_fixed"
        options={EXPENSE_TYPE_LABELS}
        defaultValue={category && String(category.is_fixed)}
        required
      />
    </ItemForm>
  );
}

export default CategoryForm;
