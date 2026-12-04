import { useState, type FormEvent } from 'react';
import { getDemoAdmin } from '../../../shared/models/adminService';
import { useAdminSession } from './adminStore';

/** ViewModel for the Secretariat sign-in screen (mock auth). */
export const useAdminLoginViewModel = () => {
  const { signIn } = useAdminSession();
  const demo = getDemoAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  };

  const useDemo = () => {
    setEmail(demo.email);
    setPassword('demo1234');
    setError(null);
  };

  return { email, setEmail, password, setPassword, error, busy, submit, useDemo, demoEmail: demo.email };
};
