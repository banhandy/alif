export function formatIdr(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${formatted}`;
}

export function formatWeight(grams: number): string {
  const safeGrams = Math.max(0, Math.round(grams));
  if (safeGrams >= 1000) {
    const kg = (safeGrams / 1000).toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
    return `${safeGrams} gr (${kg} kg)`;
  }
  return `${safeGrams} gr`;
}
