// Utilidades para generar archivos CSV que abran bien en Excel y Google Sheets

// Punto y coma: Excel en español (Colombia) usa la coma para los decimales,
// así que espera el punto y coma como separador de columnas
const SEPARATOR = ';';

// Marca al inicio del archivo para que Excel lo lea como UTF-8 (tildes y eñes)
const UTF8_BOM = '\uFEFF';

// Caracteres con los que Excel interpreta una celda como fórmula
const FORMULA_START = /^[=+\-@\t\r]/;

function escapeCell(value) {
  if (value === null || value === undefined) return '';

  let text = String(value);

  // Inyección de fórmulas: una nota como "=HYPERLINK(...)" se ejecutaría al abrir
  // el archivo en Excel. Un apóstrofo al inicio la convierte en texto normal.
  // Solo se aplica a textos; los números negativos no pasan por aquí.
  if (typeof value === 'string' && FORMULA_START.test(text)) {
    text = `'${text}`;
  }

  // Si tiene separador, comillas o saltos de línea, va entre comillas
  // y las comillas internas se duplican
  if (/[;"\n\r]/.test(text)) {
    text = `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

// columns: [{ header: 'Fecha', value: (row) => row.transaction_date }, ...]
function toCsv(rows, columns) {
  const lines = [
    columns.map((column) => escapeCell(column.header)).join(SEPARATOR),
    ...rows.map((row) => columns.map((column) => escapeCell(column.value(row))).join(SEPARATOR)),
  ];

  return UTF8_BOM + lines.join('\r\n') + '\r\n';
}

module.exports = { toCsv, escapeCell };
