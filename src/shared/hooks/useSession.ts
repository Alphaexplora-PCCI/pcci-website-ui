import { createContext, useContext } from 'react';
import type { MemberAccount } from '../models/types';

export interface SessionApi {
  account: MemberAccount | null;
  /** True while a saved login is being checked with the API on page load. */
  isRestoring: boolean;
  /** True when the signed-in account is an ACTIVE member (member rates, member-only files). */
  isActiveMember: boolean;
  isSigningIn: boolean;
  signIn: (email: string, password: string) => Promise<MemberAccount>;
  /** Use a login the API just issued (e.g. after paying from the emailed link). */
  adopt: (token: string, account: MemberAccount) => void;
  signOut: () => void;
  /** Re-read the account after a change (payment, profile edit). */
  refresh: () => Promise<void>;
}

export const SessionContext = createContext<SessionApi | null>(null);

/** The signed-in member (Member Portal), backed by a token from the API. */
export const useSession = (): SessionApi => {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
};
