/**
 * Section R: login opens the home of the last-used mode (spec UC-ER-02; DI-11, DI-29).
 *
 * `login()` opens Driver home when the role is driver and Home otherwise. Today nothing in the UI
 * reaches Login with the role set to driver (the role is reset on logout and nothing is stored between
 * sessions: DI-29 in docs/DEFERRED_ISSUES.md), but the branch is kept on purpose because it is how the
 * spec behaves once the last mode is remembered. These tests pin it (DI-11, decided 2026-12-02).
 *
 * This is the one smoke test that does NOT drive the app through `App` alone: it builds the same
 * providers and the shell itself, and sets the role before the user logs in, to stand in for "the
 * last-used mode was remembered". If the providers move, update this file.
 */
import React, { useEffect } from "react";
import { render } from "@testing-library/react-native";
import { describe, expect, it } from "@jest/globals";
import { LocaleProvider } from "../../src/i18n/LocaleContext";
import { AppStateProvider } from "../../src/state/AppStateContext";
import { NavigationProvider } from "../../src/state/NavigationContext";
import { SessionProvider, useSession } from "../../src/state/SessionContext";
import { AppShell } from "../../src/shell/AppShell";
import { isAt, login, makeTr } from "../helpers";

/** Sets the remembered role once, before the user logs in. */
function PresetRole({ driver }: { driver: boolean }) {
  const { setIsDriver } = useSession();
  useEffect(() => {
    setIsDriver(driver);
  }, [driver, setIsDriver]);
  return null;
}

async function renderWithRole(driver: boolean) {
  await render(
    <LocaleProvider>
      <SessionProvider>
        <AppStateProvider>
          <NavigationProvider>
            <PresetRole driver={driver} />
            <AppShell />
          </NavigationProvider>
        </AppStateProvider>
      </SessionProvider>
    </LocaleProvider>,
  );
}

describe("R. Login opens the last-used mode", () => {
  it("R1: with the last-used mode driver, login opens Driver home", async () => {
    const t = makeTr("en");
    await renderWithRole(true);
    expect(isAt.login(t)).toBe(true);
    await login(t);
    expect(isAt.driverHome(t)).toBe(true);
    expect(isAt.home(t)).toBe(false);
  });

  it("R2: with the last-used mode passenger, login opens Home", async () => {
    const t = makeTr("en");
    await renderWithRole(false);
    await login(t);
    expect(isAt.home(t)).toBe(true);
    expect(isAt.driverHome(t)).toBe(false);
  });
});
