/** The 16 barangays of Marikina City, for a member's directory listing. */
export const MARIKINA_BARANGAYS = [
  'Barangka',
  'Calumpang',
  'Concepcion Uno',
  'Concepcion Dos',
  'Fortune',
  'Industrial Valley Complex',
  'Jesus de la Peña',
  'Malanday',
  'Marikina Heights',
  'Nangka',
  'Parang',
  'San Roque',
  'Santa Elena',
  'Santo Niño',
  'Tañong',
  'Tumana',
] as const;

export const isMarikinaBarangay = (value: string) => (MARIKINA_BARANGAYS as readonly string[]).includes(value);

/** B2B, B2C or both, as shown on the listing. */
export const BUSINESS_TYPES = [
  { value: 'B2B', label: 'B2B: sells to other businesses' },
  { value: 'B2C', label: 'B2C: sells to consumers' },
  { value: 'B2B & B2C', label: 'B2B & B2C: both' },
] as const;
