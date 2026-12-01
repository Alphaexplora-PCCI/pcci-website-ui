import { useState } from 'react';
import { getSiteConfig, submitInquiry } from '../../../shared/models/apiService';
import type { Inquiry } from '../../../shared/models/types';
import { isEmail, normalizePhone } from '../../../shared/utils/validation';

type Field = keyof Inquiry | 'consent';
export const SUBJECTS = ['Membership', 'Events & sponsorship', 'Advocacy concern', 'Media & partnerships', 'Other'];

/** ViewModel for the Contact page and inquiry form. */
export const useContactViewModel = () => {
  const siteConfig = getSiteConfig();
  const [values, setValues] = useState<Inquiry>({ name: '', email: '', phone: '', subject: SUBJECTS[0], message: '' });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [reference, setReference] = useState<string | null>(null);

  const validate = (): boolean => {
    const e: Partial<Record<Field, string>> = {};
    if (values.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!isEmail(values.email)) e.email = 'Please enter a valid email address.';
    if (values.phone && normalizePhone(values.phone).replace(/\D/g, '').length < 7) e.phone = 'Please check the phone number.';
    if (values.message.trim().length < 10) e.message = 'Please tell us a little more (at least 10 characters).';
    if (!consent) e.consent = 'Please agree so we can process your inquiry.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const setField = (f: keyof Inquiry, v: string) => {
    setValues((s) => ({ ...s, [f]: v }));
    if (errors[f]) setErrors((e) => ({ ...e, [f]: undefined }));
  };

  const submit = async () => {
    if (!validate()) return;
    setStatus('sending');
    const res = await submitInquiry(values);
    setReference(res.reference);
    setStatus('sent');
  };

  const reset = () => {
    setValues({ name: '', email: '', phone: '', subject: SUBJECTS[0], message: '' });
    setConsent(false);
    setStatus('idle');
  };

  return {
    siteConfig,
    mapSrc: `https://www.google.com/maps?q=${encodeURIComponent(siteConfig.mapQuery)}&output=embed`,
    values,
    setField,
    consent,
    setConsent: (v: boolean) => {
      setConsent(v);
      if (v) setErrors((e) => ({ ...e, consent: undefined }));
    },
    errors,
    status,
    reference,
    submit,
    reset,
  };
};
