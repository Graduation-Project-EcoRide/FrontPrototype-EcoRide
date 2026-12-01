import React from "react";
import { LocaleProvider } from "./src/i18n/LocaleContext";
import { SessionProvider } from "./src/state/SessionContext";
import { AppStateProvider } from "./src/state/AppStateContext";
import { NavigationProvider } from "./src/state/NavigationContext";
import { AppShell } from "./src/shell/AppShell";

export default function App() {
  return (
    <LocaleProvider>
      <SessionProvider>
        <AppStateProvider>
          <NavigationProvider>
            <AppShell />
          </NavigationProvider>
        </AppStateProvider>
      </SessionProvider>
    </LocaleProvider>
  );
}
