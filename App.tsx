import { LocaleProvider } from "./src/i18n/LocaleContext";
import { NotificationsProvider } from "./src/notifications/NotificationsContext";
import { RealtimeConnection } from "./src/realtime/RealtimeConnection";
import { SessionProvider } from "./src/state/SessionContext";
import { AppStateProvider } from "./src/state/AppStateContext";
import { NavigationProvider } from "./src/state/NavigationContext";
import { AppShell } from "./src/shell/AppShell";

export default function App() {
  return (
    <LocaleProvider>
      <SessionProvider>
        <RealtimeConnection />
        <NotificationsProvider>
          <AppStateProvider>
            <NavigationProvider>
              <AppShell />
            </NavigationProvider>
          </AppStateProvider>
        </NotificationsProvider>
      </SessionProvider>
    </LocaleProvider>
  );
}
