const pool = require('../db');
const AppError = require('../utils/AppError');

const GOAL_FIELDS = ['needs_pct', 'wants_pct', 'savings_pct'];

// Metas de porcentaje del usuario (se crean con 50/30/20 al registrarse)
async function get(userId) {
  const { rows } = await pool.query(
    'SELECT needs_pct, wants_pct, savings_pct, updated_at FROM goals WHERE user_id = $1',
    [userId]
  );
  if (!rows[0]) throw new AppError(404, 'Metas no encontradas');
  return rows[0];
}

// Revisa que lleguen los tres porcentajes, enteros entre 0 y 100, y que sumen 100
function validateGoals(input = {}) {
  for (const field of GOAL_FIELDS) {
    const value = input[field];
    if (!Number.isInteger(value) || value < 0 || value > 100) {
      throw new AppError(400, `${field} debe ser un número entero entre 0 y 100`);
    }
  }

  const total = GOAL_FIELDS.reduce((sum, field) => sum + input[field], 0);
  if (total !== 100) {
    throw new AppError(400, `Los porcentajes deben sumar 100 (ahora suman ${total})`);
  }

  return { needs_pct: input.needs_pct, wants_pct: input.wants_pct, savings_pct: input.savings_pct };
}

// Reemplaza las metas del usuario
async function update(userId, input) {
  const goals = validateGoals(input);

  const { rows } = await pool.query(
    `UPDATE goals
     SET needs_pct = $1, wants_pct = $2, savings_pct = $3
     WHERE user_id = $4
     RETURNING needs_pct, wants_pct, savings_pct, updated_at`,
    [goals.needs_pct, goals.wants_pct, goals.savings_pct, userId]
  );
  if (!rows[0]) throw new AppError(404, 'Metas no encontradas');
  return rows[0];
}

module.exports = { get, update };
