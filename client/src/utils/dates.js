// Convierte 'AAAA-MM-DD' en Date. Se usa UTC al crearla y al mostrarla para que
// la zona horaria del navegador no la corra un día
function toUtcDate(date) {
  return new Date(`${date}T00:00:00Z`);
}

// Fecha de hoy en Colombia, como 'AAAA-MM-DD' (el formato sueco es justo ese)
export function getToday() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bogota' }).format(new Date());
}

// '2026-12-28' → '28 de diciembre'
export function formatDay(date) {
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(toUtcDate(date));
}

// '2026-12' → 'diciembre de 2026'
export function formatMonth(month) {
  return new Intl.DateTimeFormat('es-CO', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(toUtcDate(`${month}-01`));
}

// '2026-12-28' → '2026-12'
export function getMonth(date) {
  return date.slice(0, 7);
}

// Suma o resta meses: addMonths('2026-12', 1) → '2027-01'
export function addMonths(month, amount) {
  const date = toUtcDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);

  return date.toISOString().slice(0, 7);
}
