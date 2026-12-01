import React, { useEffect } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Button, Notice, Txt } from "./src/components/primitives";
import { BottomTabs } from "./src/components/BottomTabs";
import { AppIcon } from "./src/components/shared";
import { authScreens } from "./src/constants";
import { palette, radius } from "./src/theme";
import type { ScreenId } from "./src/types";
import { useToggleLanguage } from "./src/hooks/useToggleLanguage";
import { LocaleProvider, useLocale } from "./src/i18n/LocaleContext";
import { SessionProvider, useSession } from "./src/state/SessionContext";
import { AppStateProvider, useAppState } from "./src/state/AppStateContext";
import { NavigationProvider, useNavigation } from "./src/state/NavigationContext";
import { WalletScreen } from "./src/screens/shared/WalletScreen";
import { AlertsScreen } from "./src/screens/shared/AlertsScreen";
import { HistoryScreen } from "./src/screens/shared/HistoryScreen";
import { HomeScreen } from "./src/screens/passenger/HomeScreen";
import { RidesScreen } from "./src/screens/passenger/RidesScreen";
import { RideDetailScreen } from "./src/screens/passenger/RideDetailScreen";
import { BookingScreen } from "./src/screens/passenger/BookingScreen";
import { SettingsScreen } from "./src/screens/shared/SettingsScreen";
import { ProfileScreen } from "./src/screens/shared/ProfileScreen";
import { SecurityScreen } from "./src/screens/shared/SecurityScreen";
import { SupportScreen } from "./src/screens/shared/SupportScreen";
import { MapScreen } from "./src/screens/shared/MapScreen";
import { DriverApplyScreen } from "./src/screens/driver/DriverApplyScreen";
import { DriverHomeScreen } from "./src/screens/driver/DriverHomeScreen";
import { OfferRideScreen } from "./src/screens/driver/OfferRideScreen";
import { RequestsScreen } from "./src/screens/driver/RequestsScreen";
import { ChatScreen } from "./src/screens/shared/ChatScreen";
import { AuthScreen } from "./src/screens/auth/AuthScreen";

const screenTitles: Partial<Record<ScreenId, [string, string]>> = {
  rideDetail: ["Ride details", "تفاصيل الرحلة"],
  booking: ["Booking preview", "معاينة الحجز"],
  wallet: ["Wallet", "المحفظة"],
  alerts: ["Notifications", "الإشعارات"],
  profile: ["Personal information", "المعلومات الشخصية"],
  security: ["Password & security", "كلمة المرور والأمان"],
  support: ["Help & support", "المساعدة والدعم"],
  history: ["Ride history", "سجل الرحلات"],
  driverApply: ["Become a driver", "انضم كسائق"],
  offerRide: ["Create a ride", "إنشاء رحلة"],
  requests: ["Passenger requests", "طلبات الركاب"],
  chat: ["Messages", "الرسائل"],
};



export default function App() {
  return (
    <LocaleProvider>
      <SessionProvider>
        <AppStateProvider>
          <NavigationProvider>
            <AppContent />
          </NavigationProvider>
        </AppStateProvider>
      </SessionProvider>
    </LocaleProvider>
  );
}

function AppContent() {
  const { rtl, tr } = useLocale();
  const { isDriver, resetSession } = useSession();
  const { showLogoutConfirm, setShowLogoutConfirm, resetAppState } = useAppState();
  const { screen, notice, go, tabTo, back, resetNavigation } = useNavigation();
  const toggleLanguage = useToggleLanguage();

  // Logout: navigation back to the start, the app-level state back to its starting values,
  // and the session. Language is kept on purpose.
  const logout = () => {
    resetNavigation();
    resetAppState();
    resetSession();
  };

  const showBack = !["login", "signup", "forgot", "otp", "home", "rides", "map", "settings", "driverHome", "requests"].includes(screen);
  // Android hardware Back: close the logout dialog, or use the in-app back
  // navigation on screens that show a back arrow (and on auth sub-screens).
  // On root screens it returns false so the OS keeps its default behavior.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (showLogoutConfirm) {
        setShowLogoutConfirm(false);
        return true;
      }
      if (screen === "login") return false;
      if (authScreens.includes(screen) || showBack) {
        back();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  });

  const titlePair = screenTitles[screen];
  const headerTitle = titlePair ? tr(titlePair[0], titlePair[1]) : "EcoRide";
  const showTabs =
    ["home", "rides", "map", "settings", "driverHome", "requests"].includes(screen) ||
    (screen === "chat" && isDriver);

  const renderPage = (): React.ReactNode => {
    switch (screen) {
      case "login":
      case "signup":
      case "otp":
      case "forgot":
        return <AuthScreen />;
      case "home":
        return <HomeScreen />;
      case "rides":
        return <RidesScreen />;
      case "rideDetail":
        return <RideDetailScreen />;
      case "booking":
        return <BookingScreen />;
      case "map":
        return <MapScreen />;
      case "wallet":
        return <WalletScreen />;
      case "alerts":
        return <AlertsScreen />;
      case "settings":
        return <SettingsScreen />;
      case "profile":
        return <ProfileScreen />;
      case "security":
        return <SecurityScreen />;
      case "support":
        return <SupportScreen />;
      case "history":
        return <HistoryScreen />;
      case "driverApply":
        return <DriverApplyScreen />;
      case "driverHome":
        return <DriverHomeScreen />;
      case "offerRide":
        return <OfferRideScreen />;
      case "requests":
        return <RequestsScreen />;
      case "chat":
        return <ChatScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const isAuth = authScreens.includes(screen);
  if (isAuth) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: screen === "login" ? "#A8E2B6" : palette.background }]}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
          {renderPage()}
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.app}>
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
        <View style={styles.content}>{renderPage()}</View>
        {showTabs ? (
          <BottomTabs current={screen} driver={isDriver} onSelect={tabTo} />
        ) : null}
      </KeyboardAvoidingView>
      {showLogoutConfirm ? (
        <View style={styles.logoutOverlay}>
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
