/** Pure formatting helpers. */

const peso = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  maximumFractionDigits: 0,
});

export const formatPeso = (amount: number): string => (amount === 0 ? 'Free' : peso.format(amount));

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter((w) => /^[A-Za-zÀ-ÿ]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

export const pad2 = (n: number): string => n.toString().padStart(2, '0');
