import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fetchMyAccount, memberLogin } from '../models/apiService';
import { getToken, onTokenExpired, setToken } from '../models/http';
import type { MemberAccount } from '../models/types';
import { SessionContext, type SessionApi } from '../hooks/useSession';

/** Holds the signed-in member account for the whole app. */
export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [account, setAccount] = useState<MemberAccount | null>(null);
  // A saved token is checked with the API before the portal renders.
  const [isRestoring, setIsRestoring] = useState(() => Boolean(getToken('member')));
  const [isSigningIn, setIsSigningIn] = useState(false);

  useEffect(() => {
    if (!getToken('member')) return;
    let alive = true;
    fetchMyAccount()
      .then((acc) => alive && setAccount(acc))
      .catch(() => alive && setToken('member', null))
      .finally(() => alive && setIsRestoring(false));
    return () => {
      alive = false;
    };
  }, []);

  // An expired token signs the member out everywhere.
  useEffect(
    () =>
      onTokenExpired((kind) => {
        if (kind !== 'member') return;
        setToken('member', null);
        setAccount(null);
      }),
    [],
  );

  const signIn = useCallback(async (email: string, password: string) => {
    setIsSigningIn(true);
    try {
      const { token, account: acc } = await memberLogin(email.trim(), password);
      setToken('member', token);
      setAccount(acc);
      return acc;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const adopt = useCallback((token: string, acc: MemberAccount) => {
    setToken('member', token);
    setAccount(acc);
  }, []);

  const signOut = useCallback(() => {
    setToken('member', null);
    setAccount(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken('member')) return;
    try {
      setAccount(await fetchMyAccount());
    } catch {
      /* keep what we have; an expired token is handled above */
    }
  }, []);

  const value = useMemo<SessionApi>(
    () => ({ account, isRestoring, isActiveMember: account?.status === 'ACTIVE', isSigningIn, signIn, adopt, signOut, refresh }),
    [account, isRestoring, isSigningIn, signIn, adopt, signOut, refresh],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};
