const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const pool = require('../db');
const AppError = require('../utils/AppError');
const { isValidEmail } = require('../utils/validators');
const { createDefaultCategories } = require('./categories.service');

// Rondas de cifrado de bcrypt: 10 por defecto; en las pruebas se usan menos para ir más rápido
const DEFAULT_SALT_ROUNDS = 10;
const configuredRounds = Number(process.env.BCRYPT_ROUNDS);
const SALT_ROUNDS =
  Number.isInteger(configuredRounds) && configuredRounds >= 4 && configuredRounds <= 15
    ? configuredRounds
    : DEFAULT_SALT_ROUNDS;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_BYTES = 72; // bcrypt ignora lo que pase de 72 bytes
const UNIQUE_VIOLATION = '23505'; // código de PostgreSQL para valores repetidos
const INVALID_CREDENTIALS = 'Correo o contraseña incorrectos';

// Cifrado falso para comparar cuando el correo no existe: así el login
// tarda lo mismo exista o no la cuenta (evita ataques de tiempo)
const DUMMY_HASH = bcrypt.hashSync('contraseña-que-nadie-usa', SALT_ROUNDS);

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

// Crea el usuario, sus metas 50/30/20 y sus categorías por defecto en una sola transacción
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
    await createDefaultCategories(client, user.id);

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

// Revisa que lleguen correo y contraseña; lanza AppError(400) si faltan
function validateLoginInput({ email, password } = {}) {
  if (typeof email !== 'string' || email.trim() === '') {
    throw new AppError(400, 'El correo es obligatorio');
  }
  if (typeof password !== 'string' || password === '') {
    throw new AppError(400, 'La contraseña es obligatoria');
  }

  return { email: email.trim().toLowerCase(), password };
}

// Crea un token firmado que identifica al usuario
function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error('Falta la variable JWT_SECRET en el archivo .env');
  }

  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// Verifica las credenciales y devuelve el usuario (sin contraseña) y su token
async function login(input) {
  const { email, password } = validateLoginInput(input);

  const { rows } = await pool.query(
    'SELECT id, name, email, password_hash, created_at FROM users WHERE email = $1',
    [email]
  );
  const user = rows[0];

  // Siempre se compara, aunque el usuario no exista, para no revelar nada con el tiempo
  const passwordMatches = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);

  if (!user || !passwordMatches) {
    throw new AppError(401, INVALID_CREDENTIALS);
  }

  const token = createToken(user.id);
  const { password_hash: _passwordHash, ...publicUser } = user;

  return { user: publicUser, token };
}

// Devuelve los datos del usuario que inició sesión
async function getCurrentUser(userId) {
  const { rows } = await pool.query(
    'SELECT id, name, email, created_at FROM users WHERE id = $1',
    [userId]
  );

  // El token es válido pero la cuenta ya no existe
  if (!rows[0]) {
    throw new AppError(401, 'Sesión inválida, inicia sesión de nuevo');
  }

  return rows[0];
}

module.exports = { register, login, getCurrentUser, validateRegisterInput, validateLoginInput };
