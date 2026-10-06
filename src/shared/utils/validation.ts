/** Pure validation for the registration forms (members + events). */
import type { RegistrantDetails, RegistrantErrors, RegistrantField } from '../models/types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** PH mobile: 09XXXXXXXXX or +639XXXXXXXXX / 639XXXXXXXXX */
const PH_MOBILE_RE = /^(?:\+?63|0)9\d{9}$/;
/** PH landline with area code, e.g. 02 8123 4567 */
const PH_LANDLINE_RE = /^(?:\+?63|0)\d{8,10}$/;

export const normalizePhone = (raw: string): string => raw.replace(/[\s\-().]/g, '');

export const validateField = (field: RegistrantField, value: string): string | undefined => {
  const v = value.trim();
  switch (field) {
    case 'firstName':
      if (!v) return 'Please enter your first name.';
      if (v.length < 2) return 'That looks a little short.';
      return undefined;
    case 'lastName':
      if (!v) return 'Please enter your last name.';
      if (v.length < 2) return 'That looks a little short.';
      return undefined;
    case 'contactNumber': {
      if (!v) return 'We need a number to reach you.';
      const n = normalizePhone(v);
      if (!PH_MOBILE_RE.test(n) && !PH_LANDLINE_RE.test(n)) return 'Use a PH number, e.g. 0917 123 4567.';
      return undefined;
    }
    case 'email':
      if (!v) return 'Please enter your email.';
      if (!EMAIL_RE.test(v)) return 'That email doesn’t look right.';
      return undefined;
  }
};

export const validateRegistrant = (details: RegistrantDetails): RegistrantErrors => {
  const errors: RegistrantErrors = {};
  (Object.keys(details) as RegistrantField[]).forEach((field) => {
    const msg = validateField(field, details[field]);
    if (msg) errors[field] = msg;
  });
  return errors;
};

export const emptyRegistrant = (): RegistrantDetails => ({
  firstName: '',
  lastName: '',
  contactNumber: '',
  email: '',
});
