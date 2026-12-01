import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { getAccountById, login } from '../models/apiService';
import type { MemberAccount } from '../models/types';
import { SessionContext, type SessionApi } from '../hooks/useSession';

const KEY = 'pcci.session.v1';
const readStored = (): string | null => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const writeStored = (id: string | null) => {
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
};

/** Holds the (mock) signed-in member account for the whole app. */
export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [account, setAccount] = useState<MemberAccount | null>(() => {
    const id = readStored();
    return id ? getAccountById(id) : null;
  });
  const [isSigningIn, setIsSigningIn] = useState(false);

  const signIn = useCallback(async (email: string, password: string) => {
    setIsSigningIn(true);
    try {
      const acc = await login(email, password);
      setAccount(acc);
      writeStored(acc.id);
      return acc;
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const signInDemo = useCallback((accountId: string) => {
    const acc = getAccountById(accountId);
    setAccount(acc);
    writeStored(acc?.id ?? null);
    return acc;
  }, []);

  const signOut = useCallback(() => {
    setAccount(null);
    writeStored(null);
  }, []);

  const refresh = useCallback(() => {
    setAccount((a) => (a ? getAccountById(a.id) : null));
  }, []);

  const value = useMemo<SessionApi>(
    () => ({ account, isActiveMember: account?.status === 'ACTIVE', isSigningIn, signIn, signInDemo, signOut, refresh }),
    [account, isSigningIn, signIn, signInDemo, signOut, refresh],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};
