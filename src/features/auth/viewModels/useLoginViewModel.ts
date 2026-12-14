import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useSession } from '../../../shared/hooks/useSession';
import { isEmail } from '../../../shared/utils/validation';

/** ViewModel for the member login page. */
export const useLoginViewModel = () => {
  const { signIn, isSigningIn, account, signOut } = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/portal';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!isEmail(email)) return setError('Enter the email address you used to apply.');
    if (!password) return setError('Enter your password.');
    try {
      await signIn(email, password);
      navigate(next, { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
    }
  };

  return { email, setEmail, password, setPassword, error, submit, isSigningIn, account, signOut, next };
};
