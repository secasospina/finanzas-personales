const numberFormatter = new Intl.NumberFormat('es-CO', { useGrouping: 'always' });

// 1200000 → '1.200.000'
export function formatNumber(value) {
  return numberFormatter.format(value);
}

// 1200000 → '$ 1.200.000' (con un espacio que no se parte en dos líneas)
export function formatMoney(value) {
  return `$\u00a0${formatNumber(value)}`;
}

// '1.200.000' → 1200000. Descarta los centavos de un valor pegado, como '1.200.000,00'
export function parseAmount(text) {
  return Number(text.replace(/,\d{1,2}$/, '').replace(/\D/g, ''));
}
