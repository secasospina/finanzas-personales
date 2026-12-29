// Grupos en el orden en que se muestran
export const GROUP_LABELS = {
  needs: 'Necesidades',
  wants: 'Gustos',
  savings: 'Ahorro y deudas',
};

// Un <select> solo maneja texto, por eso las claves son 'true' y 'false'
export const EXPENSE_TYPE_LABELS = {
  true: 'Gasto fijo',
  false: 'Gasto variable',
};

export function getExpenseTypeLabel(isFixed) {
  return EXPENSE_TYPE_LABELS[String(isFixed)];
}
