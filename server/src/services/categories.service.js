const pool = require('../db');
const AppError = require('../utils/AppError');
const { isValidUuid } = require('../utils/validators');

const BUDGET_GROUPS = ['needs', 'wants', 'savings']; // necesidades, gustos, ahorro y deudas
const UNIQUE_VIOLATION = '23505';
const NOT_FOUND_MESSAGE = 'Categoría no encontrada';

// Categorías que recibe cada usuario al registrarse.
// Son filas normales del usuario: puede editarlas, desactivarlas o borrarlas.
const DEFAULT_CATEGORIES = [
  { name: 'Arriendo o cuota de vivienda', budget_group: 'needs', is_fixed: true },
  { name: 'Servicios públicos', budget_group: 'needs', is_fixed: true },
  { name: 'Internet y celular', budget_group: 'needs', is_fixed: true },
  { name: 'Mercado', budget_group: 'needs', is_fixed: false },
  { name: 'Transporte', budget_group: 'needs', is_fixed: false },
  { name: 'Salud', budget_group: 'needs', is_fixed: false },
  { name: 'Seguridad social', budget_group: 'needs', is_fixed: true },
  { name: 'Restaurantes y domicilios', budget_group: 'wants', is_fixed: false },
  { name: 'Entretenimiento y salidas', budget_group: 'wants', is_fixed: false },
  { name: 'Suscripciones', budget_group: 'wants', is_fixed: true },
  { name: 'Ropa', budget_group: 'wants', is_fixed: false },
  { name: 'Pago de deudas', budget_group: 'savings', is_fixed: true },
  { name: 'Ahorro', budget_group: 'savings', is_fixed: false },
];

// Columnas que se devuelven al usuario (nunca user_id ni deleted_at)
const PUBLIC_COLUMNS = 'id, name, budget_group, is_fixed, is_active, created_at, updated_at';

// Revisa y limpia los datos; con partial = true solo valida los campos que llegan
function validateCategoryInput(input = {}, { partial = false } = {}) {
  const data = {};

  if (!partial || input.name !== undefined) {
    if (typeof input.name !== 'string' || input.name.trim() === '') {
      throw new AppError(400, 'El nombre es obligatorio');
    }
    if (input.name.trim().length > 100) {
      throw new AppError(400, 'El nombre no puede tener más de 100 caracteres');
    }
    data.name = input.name.trim();
  }

  if (!partial || input.budget_group !== undefined) {
    if (!BUDGET_GROUPS.includes(input.budget_group)) {
      throw new AppError(400, `El grupo debe ser uno de: ${BUDGET_GROUPS.join(', ')}`);
    }
    data.budget_group = input.budget_group;
  }

  // is_fixed es opcional al crear (por defecto variable)
  if (input.is_fixed !== undefined) {
    if (typeof input.is_fixed !== 'boolean') {
      throw new AppError(400, 'is_fixed debe ser true o false');
    }
    data.is_fixed = input.is_fixed;
  } else if (!partial) {
    data.is_fixed = false;
  }

  if (partial && input.is_active !== undefined) {
    if (typeof input.is_active !== 'boolean') {
      throw new AppError(400, 'is_active debe ser true o false');
    }
    data.is_active = input.is_active;
  }

  if (partial && Object.keys(data).length === 0) {
    throw new AppError(400, 'No se envió ningún campo para actualizar');
  }

  return data;
}

function assertValidId(id) {
  if (!isValidUuid(id)) {
    throw new AppError(404, NOT_FOUND_MESSAGE);
  }
}

function handleUniqueName(error) {
  if (error.code === UNIQUE_VIOLATION) {
    throw new AppError(409, 'Ya tienes una categoría con ese nombre');
  }
  throw error;
}

// Crea las categorías por defecto de un usuario nuevo.
// Recibe el client de la transacción del registro, para que todo se cree junto.
async function createDefaultCategories(client, userId) {
  const values = [];
  const placeholders = DEFAULT_CATEGORIES.map((category, i) => {
    values.push(userId, category.name, category.budget_group, category.is_fixed);
    const n = i * 4;
    return `($${n + 1}, $${n + 2}, $${n + 3}, $${n + 4})`;
  });

  await client.query(
    `INSERT INTO categories (user_id, name, budget_group, is_fixed)
     VALUES ${placeholders.join(', ')}`,
    values
  );
}

// Lista las categorías del usuario (sin las borradas), agrupadas por grupo
async function list(userId) {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_COLUMNS}
     FROM categories
     WHERE user_id = $1 AND deleted_at IS NULL
     ORDER BY budget_group, name`,
    [userId]
  );
  return rows;
}

async function create(userId, input) {
  const { name, budget_group: budgetGroup, is_fixed: isFixed } = validateCategoryInput(input);

  try {
    const { rows } = await pool.query(
      `INSERT INTO categories (user_id, name, budget_group, is_fixed)
       VALUES ($1, $2, $3, $4)
       RETURNING ${PUBLIC_COLUMNS}`,
      [userId, name, budgetGroup, isFixed]
    );
    return rows[0];
  } catch (error) {
    return handleUniqueName(error);
  }
}

// Actualiza solo los campos que llegan (también sirve para las categorías por defecto)
async function update(userId, id, input) {
  assertValidId(id);
  const data = validateCategoryInput(input, { partial: true });

  const columns = Object.keys(data);
  const setClause = columns.map((column, i) => `${column} = $${i + 1}`).join(', ');
  const values = columns.map((column) => data[column]);

  try {
    const { rows } = await pool.query(
      `UPDATE categories
       SET ${setClause}
       WHERE id = $${columns.length + 1} AND user_id = $${columns.length + 2} AND deleted_at IS NULL
       RETURNING ${PUBLIC_COLUMNS}`,
      [...values, id, userId]
    );

    if (!rows[0]) throw new AppError(404, NOT_FOUND_MESSAGE);
    return rows[0];
  } catch (error) {
    return handleUniqueName(error);
  }
}

// Borrado suave; no se permite si la categoría tiene movimientos
async function remove(userId, id) {
  assertValidId(id);

  const { rows: used } = await pool.query(
    `SELECT 1 FROM transactions
     WHERE category_id = $1 AND user_id = $2 AND deleted_at IS NULL
     LIMIT 1`,
    [id, userId]
  );
  if (used.length > 0) {
    throw new AppError(409, 'La categoría tiene movimientos registrados; desactívala en lugar de borrarla');
  }

  const { rowCount } = await pool.query(
    `UPDATE categories
     SET deleted_at = now()
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [id, userId]
  );
  if (rowCount === 0) throw new AppError(404, NOT_FOUND_MESSAGE);
}

module.exports = {
  list,
  create,
  update,
  remove,
  createDefaultCategories,
  BUDGET_GROUPS,
  DEFAULT_CATEGORIES,
};
