/** Pure validation for forms. */
import type { RegistrantDetails, RegistrantErrors, RegistrantField } from '../models/types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** PH mobile: 09XXXXXXXXX or +639XXXXXXXXX */
const PH_MOBILE_RE = /^(?:\+?63|0)9\d{9}$/;
/** PH landline with area code, e.g. 02 8123 4567 */
const PH_LANDLINE_RE = /^(?:\+?63|0)\d{8,10}$/;
/** TIN: 9 digits + optional 3–5 digit branch code, dashes optional */
/** Philippine TIN: 000-000-000 (9 digits) or 000-000-000-000 (12 digits). */
export const TIN_RE = /^\d{3}-\d{3}-\d{3}(-\d{3})?$/;

export const normalizePhone = (raw: string): string => raw.replace(/[\s\-().]/g, '');
export const isEmail = (v: string) => EMAIL_RE.test(v.trim());

export const validateField = (field: RegistrantField, value: string): string | undefined => {
  const v = value.trim();
  switch (field) {
    case 'firstName':
      return !v ? 'Please enter your first name.' : v.length < 2 ? 'That looks a little short.' : undefined;
    case 'lastName':
      return !v ? 'Please enter your last name.' : v.length < 2 ? 'That looks a little short.' : undefined;
    case 'contactNumber': {
      if (!v) return 'Please enter a contact number.';
      const n = normalizePhone(v);
      return !PH_MOBILE_RE.test(n) && !PH_LANDLINE_RE.test(n) ? 'Use a PH number, e.g. 0917 123 4567.' : undefined;
    }
    case 'email':
      return !v ? 'Please enter your email.' : !EMAIL_RE.test(v) ? 'Please enter a valid email address.' : undefined;
  }
};

export const validateRegistrant = (details: RegistrantDetails): RegistrantErrors => {
  const errors: RegistrantErrors = {};
  (Object.keys(details) as RegistrantField[]).forEach((f) => {
    const msg = validateField(f, details[f]);
    if (msg) errors[f] = msg;
  });
  return errors;
};

export const emptyRegistrant = (): RegistrantDetails => ({ firstName: '', lastName: '', contactNumber: '', email: '' });

export const ACCEPTED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export const validateUpload = (file: File): string | undefined => {
  if (!ACCEPTED_FILE_TYPES.includes(file.type)) return 'Upload a PDF, JPG or PNG file.';
  if (file.size > MAX_FILE_BYTES) return 'File is larger than 5 MB.';
  return undefined;
};
