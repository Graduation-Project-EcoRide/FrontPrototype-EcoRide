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
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside <SessionProvider>");
  return value;
}
