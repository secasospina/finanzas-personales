const pool = require('../db');
const AppError = require('../utils/AppError');
const goalsService = require('./goals.service');
const { currentMonth, isValidMonth, monthRange } = require('../utils/dates');

// Porcentaje con un decimal; null si no hay ingresos (no se puede dividir entre cero)
function percentOf(part, total) {
  if (total === 0) return null;
  return Math.round((part / total) * 1000) / 10;
}

// Resumen financiero de un mes ('YYYY-MM'); por defecto, el mes actual en Colombia
async function getMonthlySummary(userId, { month } = {}) {
  const selectedMonth = month ?? currentMonth();
  if (!isValidMonth(selectedMonth)) {
    throw new AppError(400, 'El mes debe tener el formato AAAA-MM');
  }
  const { start, end } = monthRange(selectedMonth);

  // Una sola consulta: cada FILTER suma solo las filas que cumplen su condición.
  // ::bigint convierte cada suma a BIGINT, que db.js transforma en número.
  const { rows } = await pool.query(
    `SELECT
       COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'income'  AND t.transaction_date >= $2), 0)::bigint AS income_total,
       COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense' AND t.transaction_date >= $2), 0)::bigint AS expense_total,
       COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense' AND t.transaction_date >= $2 AND c.budget_group = 'needs'), 0)::bigint AS needs_spent,
       COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense' AND t.transaction_date >= $2 AND c.budget_group = 'wants'), 0)::bigint AS wants_spent,
       COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense' AND t.transaction_date >= $2 AND c.budget_group = 'savings'), 0)::bigint AS savings_spent,
       COALESCE(SUM(t.amount) FILTER (WHERE t.type = 'expense' AND t.transaction_date >= $2 AND c.is_fixed), 0)::bigint AS fixed_total,
       COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END)
                FILTER (WHERE t.transaction_date < $2), 0)::bigint AS previous_balance
     FROM transactions t
     LEFT JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = $1
       AND t.deleted_at IS NULL
       AND t.transaction_date < $3`,
    [userId, start, end]
  );
  const totals = rows[0];
  const goals = await goalsService.get(userId);

  const income = totals.income_total;
  const monthBalance = income - totals.expense_total;

  // Para cada grupo: lo gastado frente a la meta
  const groups = ['needs', 'wants', 'savings'].map((group) => {
    const spent = totals[`${group}_spent`];
    const goalPct = goals[`${group}_pct`];
    const goalAmount = Math.round((income * goalPct) / 100);

    return {
      group,
      spent,
      spent_pct: percentOf(spent, income),
      goal_pct: goalPct,
      goal_amount: goalAmount,
      remaining: goalAmount - spent, // negativo = te pasaste de la meta
    };
  });

  return {
    month: selectedMonth,
    income_total: income,
    expense_total: totals.expense_total,
    month_balance: monthBalance, // lo que sobró (o faltó) en este mes
    previous_balance: totals.previous_balance, // lo acumulado de los meses anteriores
    available: totals.previous_balance + monthBalance, // con lo que cuentas en total
    fixed_total: totals.fixed_total,
    fixed_pct: percentOf(totals.fixed_total, income),
    groups,
  };
}

module.exports = { getMonthlySummary };
