import { getExpenseTypeLabel } from '../../constants/categories.js';
import CategoryForm from '../CategoryForm/CategoryForm.jsx';
import ItemCard from '../ItemCard/ItemCard.jsx';

// Tarjeta de una categoría de gasto
function CategoryCard({ category, onUpdate, onDelete }) {
  return (
    <ItemCard
      item={category}
      details={getExpenseTypeLabel(category.is_fixed)}
      deleteQuestion="¿Eliminar esta categoría?"
      renderForm={(formProps) => <CategoryForm category={category} {...formProps} />}
      onUpdate={onUpdate}
      onDelete={onDelete}
    />
  );
}

export default CategoryCard;
