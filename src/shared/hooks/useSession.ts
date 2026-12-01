import { createContext, useContext } from 'react';
import type { MemberAccount } from '../models/types';

export interface SessionApi {
  account: MemberAccount | null;
  /** True when the signed-in account is an ACTIVE member (member rates, member-only files). */
  isActiveMember: boolean;
  isSigningIn: boolean;
  signIn: (email: string, password: string) => Promise<MemberAccount>;
  signInDemo: (accountId: string) => MemberAccount | null;
  signOut: () => void;
  /** Re-read the account after a change (payment, profile edit). */
  refresh: () => void;
}

export const SessionContext = createContext<SessionApi | null>(null);

/** Mock member session (frontend demo). Real auth will come from the Node.js API. */
export const useSession = (): SessionApi => {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
};
