const pool = require('../db');
const AppError = require('../utils/AppError');
const { isValidUuid } = require('../utils/validators');

const TYPES = ['fees', 'salary', 'other']; // honorarios, salario, otro
const FREQUENCIES = ['biweekly', 'monthly', 'variable']; // quincenal, mensual, variable
const UNIQUE_VIOLATION = '23505';
const NOT_FOUND_MESSAGE = 'Fuente de ingreso no encontrada';

// Columnas que se devuelven al usuario (nunca user_id ni deleted_at)
const PUBLIC_COLUMNS = 'id, name, type, frequency, is_active, created_at, updated_at';

// Revisa y limpia los datos; con partial = true solo valida los campos que llegan
function validateIncomeSourceInput(input = {}, { partial = false } = {}) {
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

  if (!partial || input.type !== undefined) {
    if (!TYPES.includes(input.type)) {
      throw new AppError(400, `El tipo debe ser uno de: ${TYPES.join(', ')}`);
    }
    data.type = input.type;
  }

  if (!partial || input.frequency !== undefined) {
    if (!FREQUENCIES.includes(input.frequency)) {
      throw new AppError(400, `La frecuencia debe ser una de: ${FREQUENCIES.join(', ')}`);
    }
    data.frequency = input.frequency;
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

// Un id con formato inválido se trata igual que uno que no existe
function assertValidId(id) {
  if (!isValidUuid(id)) {
    throw new AppError(404, NOT_FOUND_MESSAGE);
  }
}

function handleUniqueName(error) {
  if (error.code === UNIQUE_VIOLATION) {
    throw new AppError(409, 'Ya tienes una fuente de ingreso con ese nombre');
  }
  throw error;
}

// Lista las fuentes del usuario (sin las borradas)
async function list(userId) {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_COLUMNS}
     FROM income_sources
     WHERE user_id = $1 AND deleted_at IS NULL
     ORDER BY created_at`,
    [userId]
  );
  return rows;
}

async function create(userId, input) {
  const { name, type, frequency } = validateIncomeSourceInput(input);

  try {
    const { rows } = await pool.query(
      `INSERT INTO income_sources (user_id, name, type, frequency)
       VALUES ($1, $2, $3, $4)
       RETURNING ${PUBLIC_COLUMNS}`,
      [userId, name, type, frequency]
    );
    return rows[0];
  } catch (error) {
    return handleUniqueName(error);
  }
}

// Actualiza solo los campos que llegan (nombre, tipo, frecuencia o is_active)
async function update(userId, id, input) {
  assertValidId(id);
  const data = validateIncomeSourceInput(input, { partial: true });

  // Arma "name = $1, type = $2 ..." solo con los campos recibidos
  const columns = Object.keys(data);
  const setClause = columns.map((column, i) => `${column} = $${i + 1}`).join(', ');
  const values = columns.map((column) => data[column]);

  try {
    const { rows } = await pool.query(
      `UPDATE income_sources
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

// Borrado suave; no se permite si la fuente tiene movimientos
async function remove(userId, id) {
  assertValidId(id);

  const { rows: used } = await pool.query(
    `SELECT 1 FROM transactions
     WHERE income_source_id = $1 AND user_id = $2 AND deleted_at IS NULL
     LIMIT 1`,
    [id, userId]
  );
  if (used.length > 0) {
    throw new AppError(409, 'La fuente tiene movimientos registrados; desactívala en lugar de borrarla');
  }

  const { rowCount } = await pool.query(
    `UPDATE income_sources
     SET deleted_at = now()
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [id, userId]
  );
  if (rowCount === 0) throw new AppError(404, NOT_FOUND_MESSAGE);
}

module.exports = { list, create, update, remove, TYPES, FREQUENCIES };
