import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useSession } from '../../../shared/hooks/useSession';
import { getDemoLogins, resetDemoData } from '../../../shared/models/apiService';
import { isEmail } from '../../../shared/utils/validation';

/** ViewModel for the member login page (mock auth for the frontend demo). */
export const useLoginViewModel = () => {
  const { signIn, signInDemo, isSigningIn, account, signOut } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/portal';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!isEmail(email)) return setError('Enter the email address you used to apply.');
    if (password.length < 4) return setError('Enter your password.');
    try {
      await signIn(email, password);
      navigate(next, { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
    }
  };

  const signInWithDemo = (accountId: string) => {
    resetDemoData();
    signInDemo(accountId);
    navigate(next, { replace: true });
  };

  return { email, setEmail, password, setPassword, error, submit, isSigningIn, demoLogins: getDemoLogins(), signInWithDemo, account, signOut, next };
};
