import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Button, Notice, Txt } from "../components/primitives";
import { BottomTabs } from "../components/BottomTabs";
import { AppIcon } from "../components/shared";
import { palette, radius } from "../theme";
import { useAndroidBack } from "../hooks/useAndroidBack";
import { useLocale } from "../i18n/LocaleContext";
import { activeTab, isAuthScreen, routeTitle, showsBackArrow, showsTabBar } from "../navigation/routes";
import { useSessionRole } from "../state/SessionContext";
import { useAppControl } from "../state/AppStateContext";
import { useNavigation } from "../state/NavigationContext";
import { ScreenRouter } from "../screens/ScreenRouter";

// While the logout dialog is open, the screen behind it is hidden from VoiceOver (iOS) and TalkBack
// (Android). The props are only added while the dialog is open, so nothing else changes. DI-08.
const hiddenFromAssistiveTech = {
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
} as const;

export function AppShell() {
  const { rtl, tr } = useLocale();
  const { isDriver, resetSession } = useSessionRole();
  const { showLogoutConfirm, setShowLogoutConfirm, resetAppState } = useAppControl();
  const { screen, notice, go, tabTo, back, resetNavigation } = useNavigation();

  // Logout: navigation back to the start, the app-level state back to its starting values,
  // and the session. Language is kept on purpose.
  const logout = () => {
    resetNavigation();
    resetAppState();
    resetSession();
  };

  const showBack = showsBackArrow(screen);
  // Android hardware Back: close the logout dialog, or use the in-app back
  // navigation on screens that show a back arrow (and on auth sub-screens).
  // On root screens it returns false so the OS keeps its default behavior.
  useAndroidBack(() => {
    if (showLogoutConfirm) {
      setShowLogoutConfirm(false);
      return true;
    }
    if (screen === "login") return false;
    if (isAuthScreen(screen) || showBack) {
      back();
      return true;
    }
    return false;
  });

  const title = routeTitle(screen);
  const headerTitle = title ? tr(title[0], title[1]) : "EcoRide";
  const showTabs = showsTabBar(screen, isDriver);

  const isAuth = isAuthScreen(screen);
  if (isAuth) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: screen === "login" ? "#A8E2B6" : palette.background }]}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
          <ScreenRouter />
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.app}
        {...(showLogoutConfirm ? hiddenFromAssistiveTech : {})}
      >
        <View style={[styles.header, rtl && { flexDirection: "row-reverse" }]}>
          {showBack ? (
            <Pressable accessibilityRole="button" accessibilityLabel={tr("Back", "رجوع")} onPress={back} style={styles.headerAction}>
              <AppIcon name={rtl ? "arrow-forward" : "arrow-back"} color={isDriver ? palette.teal : palette.green} />
            </Pressable>
          ) : (
            <View style={styles.headerAction} />
          )}
          <Txt size={20} weight="800" color={isDriver ? palette.teal : palette.green} style={{ flex: 1, textAlign: "center" }}>
            {headerTitle}
          </Txt>
          <Pressable accessibilityRole="button" accessibilityLabel={tr("Notifications", "الإشعارات")} onPress={() => go("alerts")} style={styles.headerAction}>
            <AppIcon name="notifications-outline" color={isDriver ? palette.teal : palette.green} />
          </Pressable>
        </View>
        {notice ? (
          <View style={styles.noticeWrap}>
            <Notice>{notice}</Notice>
          </View>
        ) : null}
        <View style={styles.content}><ScreenRouter /></View>
        {showTabs ? (
          <BottomTabs current={activeTab(screen)} driver={isDriver} onSelect={tabTo} />
        ) : null}
      </KeyboardAvoidingView>
      {showLogoutConfirm ? (
        <View style={styles.logoutOverlay} accessibilityViewIsModal>
          <View style={styles.logoutModal}>
            <View style={styles.logoutModalIcon}>
              <AppIcon name="log-out-outline" color={palette.danger} size={28} />
            </View>
            <Txt size={20} weight="800" color={palette.text} style={{ textAlign: "center" }}>
              {tr("Log out?", "تسجيل الخروج؟")}
            </Txt>
            <Txt size={14} color={palette.muted} style={{ textAlign: "center" }}>
              {tr("You will be returned to the login screen. In this demo, all local data will be reset.", "ستعود إلى شاشة تسجيل الدخول. في هذه المعاينة، ستُمسح جميع البيانات المحلية.")}
            </Txt>
            <Button
              title={tr("Log out", "تسجيل الخروج")}
              onPress={logout}
              tone="green"
            />
            <Button
              title={tr("Cancel", "إلغاء")}
              secondary
              onPress={() => setShowLogoutConfirm(false)}
            />
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: palette.background,
  },
  app: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    backgroundColor: palette.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.line,
  },
  headerAction: {
    width: 42,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  noticeWrap: {
    paddingHorizontal: 18,
    paddingTop: 9,
    backgroundColor: palette.background,
  },
  logoutOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  logoutModal: {
    width: "85%",
    maxWidth: 340,
    backgroundColor: palette.white,
    borderRadius: radius.card,
    padding: 28,
    gap: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  logoutModalIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: palette.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
});
