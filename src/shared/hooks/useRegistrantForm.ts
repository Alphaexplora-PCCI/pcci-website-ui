import { useCallback, useState } from 'react';
import type { RegistrantDetails, RegistrantErrors, RegistrantField } from '../models/types';
import { emptyRegistrant, validateField, validateRegistrant } from '../utils/validation';

/**
 * Reusable form-state logic for the 4-field registrant form
 * (First name, Last name, Contact number, Email).
 * Composed by the Join and Events ViewModels.
 */
export const useRegistrantForm = () => {
  const [values, setValues] = useState<RegistrantDetails>(emptyRegistrant);
  const [errors, setErrors] = useState<RegistrantErrors>({});
  const [touched, setTouched] = useState<Partial<Record<RegistrantField, boolean>>>({});

  const setField = useCallback(
    (field: RegistrantField, value: string) => {
      setValues((v) => ({ ...v, [field]: value }));
      if (touched[field]) setErrors((e) => ({ ...e, [field]: validateField(field, value) }));
    },
    [touched],
  );

  const blurField = useCallback(
    (field: RegistrantField) => {
      setTouched((t) => ({ ...t, [field]: true }));
      setErrors((e) => ({ ...e, [field]: validateField(field, values[field]) }));
    },
    [values],
  );

  const validateAll = useCallback((): boolean => {
    const next = validateRegistrant(values);
    setErrors(next);
    setTouched({ firstName: true, lastName: true, contactNumber: true, email: true });
    return Object.keys(next).length === 0;
  }, [values]);

  const reset = useCallback(() => {
    setValues(emptyRegistrant());
    setErrors({});
    setTouched({});
  }, []);

  const filledCount = (Object.values(values) as string[]).filter((v) => v.trim().length > 0).length;

  return { values, errors, touched, setField, blurField, validateAll, reset, filledCount };
};

export type RegistrantFormApi = ReturnType<typeof useRegistrantForm>;
