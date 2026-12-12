import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import type { Socket } from "socket.io-client";
import { getSocket, subscribeSocket } from "./socket";

/** The live connection, or null while signed out. */
function useSocket(): Socket | null {
  return useSyncExternalStore(subscribeSocket, getSocket);
}

/**
 * Runs `handler` for every `event` the server sends to this user. The handler may change on every render without
 * re-subscribing; the subscription follows the connection (a new sign-in is a new socket).
 */
export function useSocketEvent<Payload>(event: string, handler: (payload: Payload) => void) {
  const socket = useSocket();
  const onEvent = useEffectEvent(handler);
  useEffect(() => {
    if (!socket) return;
    const listener = (payload: Payload) => onEvent(payload);
    socket.on(event, listener);
    return () => {
      socket.off(event, listener);
    };
  }, [socket, event]);
}
