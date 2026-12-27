const TIME_ZONE = 'America/Bogota';

// Fecha de hoy en Colombia, como 'YYYY-MM-DD'
function todayInColombia() {
  // El formato sueco (sv-SE) da justamente 'YYYY-MM-DD'
  return new Intl.DateTimeFormat('sv-SE', { timeZone: TIME_ZONE }).format(new Date());
}

// Mes actual en Colombia, como 'YYYY-MM'
function currentMonth() {
  return todayInColombia().slice(0, 7);
}

// ¿Es una fecha real con formato 'YYYY-MM-DD'? (rechaza, por ejemplo, 2026-02-30)
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

// ¿Es un mes con formato 'YYYY-MM'?
function isValidMonth(value) {
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

// Primer día del mes y primer día del mes siguiente: [inicio, fin)
function monthRange(month) {
  const [year, monthNumber] = month.split('-').map(Number);
  const start = `${month}-01`;
  const next = monthNumber === 12 ? `${year + 1}-01` : `${year}-${String(monthNumber + 1).padStart(2, '0')}`;
  return { start, end: `${next}-01` };
}

module.exports = { todayInColombia, currentMonth, isValidDate, isValidMonth, monthRange };
