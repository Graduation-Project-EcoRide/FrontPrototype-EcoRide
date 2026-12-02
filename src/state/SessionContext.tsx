import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

/** Name shown until the user enters one. (The demo has no real account behind it.) */
export const DEFAULT_USER_NAME = "Maya Al-Salem";

/** Starting values of the session; logout goes back to exactly these. */
export const INITIAL_SESSION = {
  isDriver: false,
  userName: DEFAULT_USER_NAME,
  phone: "",
};

/**
 * Session data that several screens read: the role, the display name and the phone number.
 * Demo only: nothing here is sent to a server and nothing is verified.
 */
type Session = {
  isDriver: boolean;
  setIsDriver: React.Dispatch<React.SetStateAction<boolean>>;
  userName: string;
  setUserName: React.Dispatch<React.SetStateAction<string>>;
  phone: string;
  setPhone: React.Dispatch<React.SetStateAction<string>>;
  /** Back to the starting values (used by logout). */
  resetSession: () => void;
};

const SessionContext = createContext<Session | null>(null);

/**
 * The part of the session that almost never changes: the role and the reset. The shell and navigation read
 * only this, so typing a name or a phone number does not re-render them (docs/PERFORMANCE.md).
 */
type SessionRole = Pick<Session, "isDriver" | "setIsDriver" | "resetSession">;
const SessionRoleContext = createContext<SessionRole | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [isDriver, setIsDriver] = useState(INITIAL_SESSION.isDriver);
  const [userName, setUserName] = useState(INITIAL_SESSION.userName);
  const [phone, setPhone] = useState(INITIAL_SESSION.phone);
  const resetSession = useCallback(() => {
    setIsDriver(INITIAL_SESSION.isDriver);
    setUserName(INITIAL_SESSION.userName);
    setPhone(INITIAL_SESSION.phone);
  }, []);
  const value = useMemo(
    () => ({ isDriver, setIsDriver, userName, setUserName, phone, setPhone, resetSession }),
    [isDriver, userName, phone, resetSession],
  );
  // setIsDriver is a state setter, so its identity never changes: only the role itself does
  const role = useMemo<SessionRole>(() => ({ isDriver, setIsDriver, resetSession }), [isDriver, resetSession]);
  return (
    <SessionRoleContext.Provider value={role}>
      <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
    </SessionRoleContext.Provider>
  );
}

/** For the shell and navigation: re-renders only when the role changes. Screens use useSession(). */
export function useSessionRole(): SessionRole {
  const value = useContext(SessionRoleContext);
  if (!value) throw new Error("useSessionRole must be used inside <SessionProvider>");
  return value;
}

export function useSession(): Session {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside <SessionProvider>");
  return value;
}
