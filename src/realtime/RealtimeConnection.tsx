import { useEffect } from "react";
import { useSession } from "../state/SessionContext";
import { connectSocket, disconnectSocket } from "./socket";

/** Keeps the socket connection open exactly while a user is signed in. Renders nothing. */
export function RealtimeConnection() {
  const { token } = useSession();
  useEffect(() => {
    if (!token) return;
    connectSocket(token);
    return disconnectSocket;
  }, [token]);
  return null;
}
