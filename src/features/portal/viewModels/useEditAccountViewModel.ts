import { useState } from 'react';
import { cancelEmailChange, requestEmailChange, updateMyName } from '../../../shared/models/apiService';
import { useSession } from '../../../shared/hooks/useSession';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * ViewModel for the portal's "Edit profile" dialog: the member changes their
 * own name straight away; a new login email is only a request until the
 * Secretariat approves it.
 */
export const useEditAccountViewModel = () => {
  const { account, refresh } = useSession();
  const [open, setOpenState] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState<'name' | 'email' | 'cancel' | null>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [errors, setErrors] = useState<{ firstName?: string; lastName?: string; email?: string }>({});

  const setOpen = (v: boolean) => {
    if (v && account) {
      setFirstName(account.person.firstName);
      setLastName(account.person.lastName);
      setEmail('');
      setErrors({});
      setMessage(null);
    }
    setOpenState(v);
  };

  const attempt = async (key: 'name' | 'email' | 'cancel', fn: () => Promise<unknown>, ok: string) => {
    setBusy(key);
    setMessage(null);
    try {
      await fn();
      await refresh();
      setMessage({ tone: 'ok', text: ok });
      return true;
    } catch (e) {
      setMessage({ tone: 'error', text: e instanceof Error ? e.message : 'Something went wrong. Please try again.' });
      return false;
    } finally {
      setBusy(null);
    }
  };

  const nameChanged = !!account && (firstName.trim() !== account.person.firstName || lastName.trim() !== account.person.lastName);

  const saveName = async () => {
    const e: typeof errors = {};
    if (!firstName.trim()) e.firstName = 'Enter your first name.';
    if (!lastName.trim()) e.lastName = 'Enter your last name.';
    setErrors(e);
    if (Object.keys(e).length) return;
    await attempt('name', () => updateMyName(firstName.trim(), lastName.trim()), 'Name saved.');
  };

  const sendEmailChange = async () => {
    const v = email.trim().toLowerCase();
    if (!EMAIL_RE.test(v)) return setErrors({ email: 'Enter a valid email address.' });
    if (v === account?.person.email.toLowerCase()) return setErrors({ email: 'That is already your email address.' });
    setErrors({});
    if (await attempt('email', () => requestEmailChange(v), 'Request sent. Your login email changes once the Secretariat approves it.')) setEmail('');
  };

  const withdraw = () => attempt('cancel', () => cancelEmailChange(), 'Request withdrawn.');

  return {
    open,
    setOpen,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    errors,
    busy,
    message,
    nameChanged,
    saveName,
    sendEmailChange,
    withdraw,
    currentEmail: account?.person.email ?? '',
    request: account?.emailChange ?? null,
  };
};
