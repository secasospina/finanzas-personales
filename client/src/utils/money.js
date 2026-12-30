const numberFormatter = new Intl.NumberFormat('es-CO', { useGrouping: 'always' });

// 1200000 → '1.200.000'
export function formatNumber(value) {
  return numberFormatter.format(value);
}

// 1200000 → '$ 1.200.000' y -5000 → '− $ 5.000'
// (\u00a0 es un espacio que no se parte en dos líneas)
export function formatMoney(value) {
  const sign = value < 0 ? '−\u00a0' : '';

  return `${sign}$\u00a0${formatNumber(Math.abs(value))}`;
}

// 45.3 → '45,3 %'
export function formatPercent(value) {
  return `${formatNumber(value)}\u00a0%`;
}

// '1.200.000' → 1200000. Descarta los centavos de un valor pegado, como '1.200.000,00'
export function parseAmount(text) {
  return Number(text.replace(/,\d{1,2}$/, '').replace(/\D/g, ''));
}
