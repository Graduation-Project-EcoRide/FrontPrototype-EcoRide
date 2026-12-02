import { useEffect, useLayoutEffect, useRef } from "react";
import { BackHandler } from "react-native";

/**
 * Android hardware Back key. Subscribes once for the life of the component and always calls the
 * latest `handler`, so the handler may close over the current screen and state and change on every
 * render. Return true to consume the press; return false to let the OS do its default (leave the app).
 */
export function useAndroidBack(handler: () => boolean) {
  const latest = useRef(handler);
  // Updated in a layout effect, so the subscription never calls a handler from an older render.
  useLayoutEffect(() => {
    latest.current = handler;
  });
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => latest.current());
    return () => subscription.remove();
  }, []);
}
