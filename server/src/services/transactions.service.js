const pool = require('../db');
const AppError = require('../utils/AppError');
const { isValidUuid } = require('../utils/validators');
const { currentMonth, isValidDate, isValidMonth, monthRange } = require('../utils/dates');

const TYPES = ['income', 'expense']; // ingreso, egreso
const MAX_AMOUNT = 1_000_000_000_000; // un billón de pesos: tope de seguridad
const NOTE_MAX_LENGTH = 255;
const NOT_FOUND_MESSAGE = 'Movimiento no encontrado';

// Movimiento con el nombre de su fuente o categoría (sin user_id ni deleted_at)
const SELECT_TRANSACTION = `
  SELECT t.id, t.type, t.amount, t.transaction_date, t.note,
         t.income_source_id, s.name AS income_source_name,
         t.category_id, c.name AS category_name, c.budget_group, c.is_fixed,
         t.created_at, t.updated_at
  FROM transactions t
  LEFT JOIN income_sources s ON s.id = t.income_source_id
  LEFT JOIN categories c ON c.id = t.category_id
`;

// Revisa un movimiento completo y devuelve los datos limpios
function validateTransaction(input) {
  if (!TYPES.includes(input.type)) {
    throw new AppError(400, `El tipo debe ser uno de: ${TYPES.join(', ')}`);
  }

  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    throw new AppError(400, 'El monto debe ser un número entero mayor que cero');
  }
  if (input.amount > MAX_AMOUNT) {
    throw new AppError(400, 'El monto es demasiado grande');
  }

  if (!isValidDate(input.transaction_date)) {
    throw new AppError(400, 'La fecha debe ser válida y tener el formato AAAA-MM-DD');
  }

  let note = null;
  if (input.note !== undefined && input.note !== null) {
    if (typeof input.note !== 'string') {
      throw new AppError(400, 'La nota debe ser texto');
    }
    note = input.note.trim() === '' ? null : input.note.trim();
    if (note && note.length > NOTE_MAX_LENGTH) {
      throw new AppError(400, `La nota no puede tener más de ${NOTE_MAX_LENGTH} caracteres`);
    }
  }

  // Un ingreso lleva fuente y no categoría; un egreso, lo contrario
  if (input.type === 'income') {
    if (!input.income_source_id) {
      throw new AppError(400, 'Un ingreso necesita una fuente de ingreso');
    }
    if (input.category_id) {
      throw new AppError(400, 'Un ingreso no lleva categoría');
    }
  } else {
    if (!input.category_id) {
      throw new AppError(400, 'Un egreso necesita una categoría');
    }
    if (input.income_source_id) {
      throw new AppError(400, 'Un egreso no lleva fuente de ingreso');
    }
  }

  return {
    type: input.type,
    amount: input.amount,
    transaction_date: input.transaction_date,
    note,
    income_source_id: input.type === 'income' ? input.income_source_id : null,
    category_id: input.type === 'expense' ? input.category_id : null,
  };
}

// La fuente o la categoría deben existir y ser del mismo usuario.
// Esta es la regla que la base de datos no puede validar por sí sola.
async function assertReferenceBelongsToUser(userId, data) {
  const [table, id, label] =
    data.type === 'income'
      ? ['income_sources', data.income_source_id, 'La fuente de ingreso no existe']
      : ['categories', data.category_id, 'La categoría no existe'];

  if (!isValidUuid(id)) {
    throw new AppError(400, label);
  }

  const { rows } = await pool.query(
    `SELECT 1 FROM ${table} WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [id, userId]
  );
  if (rows.length === 0) {
    throw new AppError(400, label);
  }
}

function assertValidId(id) {
  if (!isValidUuid(id)) {
    throw new AppError(404, NOT_FOUND_MESSAGE);
  }
}

async function findById(userId, id) {
  const { rows } = await pool.query(
    `${SELECT_TRANSACTION}
     WHERE t.id = $1 AND t.user_id = $2 AND t.deleted_at IS NULL`,
    [id, userId]
  );
  return rows[0];
}

// Movimientos de un mes ('YYYY-MM'); por defecto, el mes actual en Colombia
async function list(userId, { month } = {}) {
  const selectedMonth = month ?? currentMonth();
  if (!isValidMonth(selectedMonth)) {
    throw new AppError(400, 'El mes debe tener el formato AAAA-MM');
  }

  const { start, end } = monthRange(selectedMonth);
  const { rows } = await pool.query(
    `${SELECT_TRANSACTION}
     WHERE t.user_id = $1 AND t.deleted_at IS NULL
       AND t.transaction_date >= $2 AND t.transaction_date < $3
     ORDER BY t.transaction_date DESC, t.created_at DESC`,
    [userId, start, end]
  );

  return { month: selectedMonth, transactions: rows };
}

async function create(userId, input = {}) {
  const data = validateTransaction(input);
  await assertReferenceBelongsToUser(userId, data);

  const { rows } = await pool.query(
    `INSERT INTO transactions
       (user_id, type, amount, transaction_date, note, income_source_id, category_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [
      userId,
      data.type,
      data.amount,
      data.transaction_date,
      data.note,
      data.income_source_id,
      data.category_id,
    ]
  );

  return findById(userId, rows[0].id);
}

// Actualiza un movimiento: mezcla lo existente con lo que llega y valida el resultado completo
async function update(userId, id, input = {}) {
  assertValidId(id);
  const existing = await findById(userId, id);
  if (!existing) throw new AppError(404, NOT_FOUND_MESSAGE);

  const fields = ['type', 'amount', 'transaction_date', 'note', 'income_source_id', 'category_id'];
  if (!fields.some((field) => input[field] !== undefined)) {
    throw new AppError(400, 'No se envió ningún campo para actualizar');
  }

  // Si cambia el tipo, se descarta la referencia del tipo anterior
  const merged = { ...existing };
  if (input.type !== undefined && input.type !== existing.type) {
    merged.income_source_id = null;
    merged.category_id = null;
  }
  for (const field of fields) {
    if (input[field] !== undefined) merged[field] = input[field];
  }

  const data = validateTransaction(merged);
  await assertReferenceBelongsToUser(userId, data);

  await pool.query(
    `UPDATE transactions
     SET type = $1, amount = $2, transaction_date = $3, note = $4,
         income_source_id = $5, category_id = $6
     WHERE id = $7 AND user_id = $8 AND deleted_at IS NULL`,
    [
      data.type,
      data.amount,
      data.transaction_date,
      data.note,
      data.income_source_id,
      data.category_id,
      id,
      userId,
    ]
  );

  return findById(userId, id);
}

// Borrado suave
async function remove(userId, id) {
  assertValidId(id);

  const { rowCount } = await pool.query(
    `UPDATE transactions
     SET deleted_at = now()
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [id, userId]
  );
  if (rowCount === 0) throw new AppError(404, NOT_FOUND_MESSAGE);
}

module.exports = { list, create, update, remove, TYPES, MAX_AMOUNT };
