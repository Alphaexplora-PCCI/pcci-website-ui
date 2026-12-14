import { useCallback, useState } from 'react';
import type { RegistrantDetails, RegistrantErrors, RegistrantField } from '../models/types';
import { emptyRegistrant, validateField, validateRegistrant } from '../utils/validation';

/**
 * Reusable form state for the core contact fields
 * (First name, Last name, Contact number, Email).
 */
export const useRegistrantForm = (initial?: RegistrantDetails | null) => {
  const [values, setValues] = useState<RegistrantDetails>(() => initial ?? emptyRegistrant());
  const [errors, setErrors] = useState<RegistrantErrors>({});
  const [touched, setTouched] = useState<Partial<Record<RegistrantField, boolean>>>({});

  // The signed-in member can load after the form appears: fill an untouched form then.
  const initialKey = initial?.email ?? '';
  const [seenKey, setSeenKey] = useState(initialKey);
  if (initialKey !== seenKey) {
    setSeenKey(initialKey);
    if (initial && Object.values(values).every((v) => !v)) setValues(initial);
  }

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

  const reset = useCallback((next?: RegistrantDetails | null) => {
    setValues(next ?? emptyRegistrant());
    setErrors({});
    setTouched({});
  }, []);

  return { values, errors, touched, setField, blurField, validateAll, reset };
};

export type RegistrantFormApi = ReturnType<typeof useRegistrantForm>;
