const bcrypt = require('bcryptjs');

const pool = require('../db');
const AppError = require('../utils/AppError');
const { isValidEmail } = require('../utils/validators');

const SALT_ROUNDS = 10;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72; // bcrypt ignora lo que pase de 72 bytes
const UNIQUE_VIOLATION = '23505'; // código de PostgreSQL para valores repetidos

// Revisa y limpia los datos del registro; lanza AppError(400) si algo está mal
function validateRegisterInput({ name, email, password } = {}) {
  if (typeof name !== 'string' || name.trim() === '') {
    throw new AppError(400, 'El nombre es obligatorio');
  }
  if (name.trim().length > 100) {
    throw new AppError(400, 'El nombre no puede tener más de 100 caracteres');
  }

  if (typeof email !== 'string' || email.trim() === '') {
    throw new AppError(400, 'El correo es obligatorio');
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (!isValidEmail(normalizedEmail)) {
    throw new AppError(400, 'El correo no tiene un formato válido');
  }

  if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
    throw new AppError(400, `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`);
  }
  if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
    throw new AppError(400, 'La contraseña es demasiado larga');
  }

  return { name: name.trim(), email: normalizedEmail, password };
}

// Crea el usuario y sus metas 50/30/20 por defecto en una sola transacción
async function register(input) {
  const { name, email, password } = validateRegisterInput(input);
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email, passwordHash]
    );
    const user = rows[0];

    await client.query('INSERT INTO goals (user_id) VALUES ($1)', [user.id]);

    await client.query('COMMIT');
    return user;
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === UNIQUE_VIOLATION) {
      throw new AppError(409, 'Ya existe una cuenta con ese correo');
    }
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { register, validateRegisterInput };
