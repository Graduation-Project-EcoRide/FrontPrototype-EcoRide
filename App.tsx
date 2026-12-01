import React, { useEffect, useRef } from "react";
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Button, Field, Notice, Txt } from "./src/components/primitives";
import { BottomTabs } from "./src/components/BottomTabs";
import { AppIcon, BrandMark, DemoBadge } from "./src/components/shared";
import { authScreens, CHAT_MAX_LENGTH, OTP_CODE_LENGTH } from "./src/constants";
import { demoOnly } from "./src/services/ecoRideApi";
import { palette, radius } from "./src/theme";
import type { ScreenId } from "./src/types";
import { useOtpTimer } from "./src/hooks/useOtpTimer";
import { useToggleLanguage } from "./src/hooks/useToggleLanguage";
import { LocaleProvider, useLocale } from "./src/i18n/LocaleContext";
import { DEFAULT_USER_NAME, SessionProvider, useSession } from "./src/state/SessionContext";
import { AppStateProvider, useAppState } from "./src/state/AppStateContext";
import { NavigationProvider, useNavigation } from "./src/state/NavigationContext";
import {
  validateChatMessage,
  validateLogin,
  validateOtp,
  validatePhone,
  validateResetPassword,
  validateSignup,
} from "./src/validation";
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
  const { isDriver, setUserName, phone, setPhone, resetSession } = useSession();
  const {
    showLogoutConfirm, setShowLogoutConfirm, fullName, setFullName, password, setPassword,
    newPassword, setNewPassword, confirmPassword, setConfirmPassword, otp, setOtp, otpPurpose,
    setOtpPurpose, resetStage, setResetStage, chatDraft, setChatDraft, chatMessages,
    setChatMessages, messageCount, setMessageCount, resetAppState,
  } = useAppState();
  const {
    screen, notice, setScreen, setHistory, setNotice, go, tabTo, back, previewAction,
    resetNavigation,
  } = useNavigation();
  const otpInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const { resendSeconds, expirySeconds: otpExpirySeconds, restart: restartOtpTimer } = useOtpTimer(screen === "otp");

  const login = () => {
    if (!validateLogin({ phone, password }).ok) {
      setNotice(
        tr(
          "Enter a phone number and a password with at least 6 characters.",
          "أدخل رقم هاتف وكلمة مرور من 6 أحرف على الأقل.",
        ),
      );
      return;
    }
    setUserName(fullName.trim() || DEFAULT_USER_NAME);
    setPassword("");
    setHistory([]);
    setScreen(isDriver ? "driverHome" : "home");
    setNotice(demoOnly("Local demo session opened"));
  };

  const submitOtp = () => {
    const otpCheck = validateOtp({ code: otp, expirySeconds: otpExpirySeconds });
    if (!otpCheck.ok) {
      setNotice(
        otpCheck.reason === "expired"
          ? tr("This preview code expired. Resend to restart the timer.", "انتهت صلاحية الرمز التجريبي. أعد الإرسال لإعادة تشغيل المؤقت.")
          : tr("Enter the 5-digit preview code.", "أدخل الرمز التجريبي المكوّن من 5 أرقام."),
      );
      return;
    }
    setNotice("");
    if (otpPurpose === "forgot") {
      setResetStage(2);
      setScreen("forgot");
      setHistory([]);
      return;
    }
    setUserName(fullName.trim() || DEFAULT_USER_NAME);
    setPassword("");
    setOtp("");
    setHistory([]);
    setScreen("home");
    setNotice(demoOnly("Registration flow previewed; account was not created"));
  };

  const sendChat = () => {
    const check = validateChatMessage(chatDraft);
    if (!check.ok) {
      // A blank message is ignored silently; only an over-long one shows a notice.
      if (check.reason === "tooLong") {
        setNotice(tr("Messages are limited to 1,000 characters.", "الرسالة لا تتجاوز 1000 حرف."));
      }
      return;
    }
    const message = check.text;
    setChatMessages((current) => [...current, { by: "You", text: message, mine: true }]);
    setChatDraft("");
    setMessageCount((count) => count + 1);
    setNotice(demoOnly("Message added to this local preview"));
  };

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

  const renderAuth = () => (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.authPage}
      showsVerticalScrollIndicator={false}
    >
      {screen === "login" ? (
        <View style={styles.authBrand}>
          <BrandMark />
          <Txt size={15} color={palette.muted} style={{ textAlign: "center", marginTop: 6 }}>
            {tr("Shared journeys, lighter footprints.", "رحلات مشتركة وأثر بيئي أقل.")}
          </Txt>
        </View>
      ) : (
        <View style={[styles.authHeader, rtl && { alignItems: "flex-end" }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tr("Back", "رجوع")}
            onPress={back}
            style={styles.backButton}
          >
            <AppIcon name={rtl ? "arrow-forward" : "arrow-back"} />
          </Pressable>
          <Txt size={26} weight="800" color={palette.teal}>
            {screen === "signup"
              ? tr("Create your account", "أنشئ حسابك")
              : screen === "otp"
                ? tr("Verify your phone", "تحقق من هاتفك")
                : tr(resetStage === 2 ? "Set a new password" : "Reset password", resetStage === 2 ? "أنشئ كلمة مرور جديدة" : "إعادة تعيين كلمة المرور")}
          </Txt>
          <Txt size={14} color={palette.muted}>
            {screen === "otp"
              ? tr("Enter the 5-digit code to continue.", "أدخل الرمز المكوّن من 5 أرقام للمتابعة.")
              : screen === "signup"
                ? tr("Your account details stay on this device in demo mode.", "تبقى بياناتك على هذا الجهاز في الوضع التجريبي.")
                : screen === "forgot" && resetStage === 2
                  ? tr("This preview does not change a real account.", "هذه المعاينة لا تغيّر حساباً حقيقياً.")
                  : tr("Use the existing authentication service when it is connected.", "استخدم خدمة المصادقة الحالية عند ربطها.")}
          </Txt>
        </View>
      )}

      {screen === "login" ? (
        <View style={styles.authForm}>
          <Field
            label={tr("Phone number", "رقم الهاتف")}
            placeholder="+962 00 000 0000"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            textContentType="telephoneNumber"
          />
          <Field
            label={tr("Password", "كلمة المرور")}
            placeholder="••••••••"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            textContentType="password"
          />
          <Button title={tr("Login", "تسجيل الدخول")} onPress={login} />
          <Pressable
            onPress={() => {
              setResetStage(0);
              go("forgot");
            }}
            style={styles.centerLink}
          >
            <Txt size={14} weight="600" color={palette.teal}>
              {tr("Forgot password?", "هل نسيت كلمة المرور؟")}
            </Txt>
          </Pressable>
          <Pressable onPress={() => go("signup")} style={styles.centerLink}>
            <Txt size={15} weight="700" color={palette.text}>
              {tr("Sign up", "إنشاء حساب")}
            </Txt>
          </Pressable>
          <Notice>{tr("The real service locks sign-in for 10 minutes after five failed attempts; lock status requires the backend.", "يقفل النظام الفعلي تسجيل الدخول 10 دقائق بعد خمس محاولات فاشلة؛ حالة القفل تتطلب الخادم.")}</Notice>
          <DemoBadge />
        </View>
      ) : screen === "signup" ? (
        <View style={styles.authForm}>
          <Field
            label={tr("Full name", "الاسم الكامل")}
            placeholder={tr("Your name", "اسمك")}
            value={fullName}
            onChangeText={setFullName}
            autoComplete="name"
          />
          <Field
            label={tr("Phone number", "رقم الهاتف")}
            placeholder="+962 00 000 0000"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <Field
            label={tr("Password", "كلمة المرور")}
            placeholder={tr("At least 6 characters", "6 أحرف على الأقل")}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <Button
            title={tr("Continue", "متابعة")}
            onPress={() => {
              if (!validateSignup({ fullName, phone, password }).ok) {
                setNotice(tr("Complete all fields; password needs 6+ characters.", "أكمل الحقول؛ يجب أن تتكون كلمة المرور من 6 أحرف على الأقل."));
                return;
              }
              setOtpPurpose("signup");
              setOtp("");
              setNotice("");
              go("otp");
            }}
          />
          <Notice>{tr("Preview only: OTP delivery is not configured, so no code is sent.", "معاينة فقط: لم يتم إعداد إرسال الرمز، لذلك لن يُرسل رمز.")}</Notice>
        </View>
      ) : screen === "otp" ? (
        <View style={styles.authForm}>
          <View style={styles.otpField}>
            <Txt size={13} weight="600" color={palette.muted}>
              {tr("5-digit verification code", "رمز التحقق المكوّن من 5 أرقام")}
            </Txt>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={tr("Enter the 5-digit code", "أدخل الرمز المكوّن من 5 أرقام")}
              onPress={() => otpInputRef.current?.focus()}
              style={styles.otpRow}
            >
              {Array.from({ length: OTP_CODE_LENGTH }, (_, index) => (
                <View key={index} style={[styles.otpCell, otp[index] ? styles.otpCellFilled : null]}>
                  <Txt size={20} weight="700" color={palette.teal}>{otp[index] || ""}</Txt>
                </View>
              ))}
              <TextInput
                ref={otpInputRef}
                value={otp}
                onChangeText={(value) => setOtp(value.replace(/\D/g, "").slice(0, OTP_CODE_LENGTH))}
                keyboardType="number-pad"
                maxLength={OTP_CODE_LENGTH}
                accessibilityLabel={tr("Verification code", "رمز التحقق")}
                style={styles.otpHiddenInput}
              />
            </Pressable>
          </View>
          <Button title={tr("Verify", "تحقق")} onPress={submitOtp} />
          <View style={styles.centerLink}>
            <Txt size={13} color={palette.muted} style={{ textAlign: "center" }}>
              {resendSeconds > 0
                ? tr(`Resend available in ${resendSeconds}s`, `إعادة الإرسال بعد ${resendSeconds} ث`)
                : tr("Resend code", "إعادة إرسال الرمز")}
            </Txt>
          </View>
          <Txt size={12} color={palette.muted} style={{ textAlign: "center" }}>
            {tr(`Code expires in ${Math.floor(otpExpirySeconds / 60)}:${String(otpExpirySeconds % 60).padStart(2, "0")}`, `تنتهي صلاحية الرمز خلال ${Math.floor(otpExpirySeconds / 60)}:${String(otpExpirySeconds % 60).padStart(2, "0")}`)}
          </Txt>
          {resendSeconds === 0 ? (
            <Pressable
              onPress={() => {
                restartOtpTimer();
                previewAction("OTP resend previewed; no code was sent");
              }}
              style={styles.centerLink}
            >
              <Txt size={14} weight="700" color={palette.green}>
                {tr("Resend code", "إعادة إرسال الرمز")}
              </Txt>
            </Pressable>
          ) : null}
          <Notice>{tr("Demo preview: any five digits continue locally; no OTP was verified.", "معاينة تجريبية: أي خمسة أرقام تتابع محلياً؛ لم يتم التحقق من رمز فعلي.")}</Notice>
        </View>
      ) : (
        <View style={styles.authForm}>
          {resetStage === 0 ? (
            <>
              <Field
                label={tr("Phone number", "رقم الهاتف")}
                placeholder="+962 00 000 0000"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
              <Button
                title={tr("Continue", "متابعة")}
                onPress={() => {
                  if (!validatePhone(phone).ok) {
                    setNotice(tr("Enter a valid phone number.", "أدخل رقم هاتف صحيحاً."));
                    return;
                  }
                  setOtpPurpose("forgot");
                  setOtp("");
                  go("otp");
                }}
              />
            </>
          ) : (
            <>
              <Field
                label={tr("New password", "كلمة المرور الجديدة")}
                placeholder={tr("12+ characters", "12 حرفاً على الأقل")}
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />
              <Field
                label={tr("Confirm new password", "تأكيد كلمة المرور الجديدة")}
                placeholder={tr("Re-enter new password", "أعد إدخال كلمة المرور")}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <Notice>{tr("Use 12+ characters with uppercase and lowercase letters, a number, and a symbol.", "استخدم 12 حرفاً على الأقل مع أحرف كبيرة وصغيرة ورقم ورمز.")}</Notice>
              <Button
                title={tr("Save new password", "حفظ كلمة المرور")}
                onPress={() => {
                  if (!validateResetPassword({ newPassword, confirmPassword }).ok) {
                    setNotice(tr("Use the required password format and make both fields match.", "استخدم تنسيق كلمة المرور المطلوب وتأكد من تطابق الحقلين."));
                    return;
                  }
                  setScreen("login");
                  setHistory([]);
                  setResetStage(0);
                  setNewPassword("");
                  setConfirmPassword("");
                  setNotice(demoOnly("Password reset previewed; no account was changed"));
                }}
              />
            </>
          )}
          <Notice>{tr("Password recovery is not connected to an authentication provider.", "استعادة كلمة المرور غير مرتبطة بمزوّد مصادقة.")}</Notice>
        </View>
      )}
      {notice ? <Notice>{notice}</Notice> : null}
      <Pressable accessibilityRole="button" onPress={toggleLanguage} style={styles.authLanguage}>
        <AppIcon name="language-outline" />
        <Txt size={13} weight="600" color={palette.teal}>
          {rtl ? "English" : "العربية"}
        </Txt>
      </Pressable>
    </ScrollView>
  );

  const renderChat = () => (
    <View style={styles.chatScreen}>
      <View>
        <Txt size={16} weight="800" color={palette.teal}>{tr("Accepted ride · sample conversation", "رحلة مقبولة · محادثة تجريبية")}</Txt>
        <Txt size={12} color={palette.muted}>{tr("Only confirmed ride participants can message.", "يمكن للمشاركين في الرحلة المؤكدة فقط المراسلة.")}</Txt>
      </View>
      <Notice>{tr("Messages stay on this device; chat API is not connected. Maximum length: 1,000 characters.", "تبقى الرسائل على هذا الجهاز؛ المحادثة غير متصلة. الحد الأقصى: 1000 حرف.")}</Notice>
      <ScrollView contentContainerStyle={styles.chatHistory} showsVerticalScrollIndicator={false}>
        {chatMessages.map((message, index) => (
          <View key={`${index}-${message.by}`} style={[styles.chatBubble, message.mine ? styles.chatBubbleMine : styles.chatBubbleOther, rtl && { alignSelf: message.mine ? "flex-start" : "flex-end" }]}>
            {!message.mine ? <Txt size={11} weight="700" color={palette.teal}>{message.by}</Txt> : null}
            <Txt size={14}>{message.text}</Txt>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.chatComposer, rtl && { flexDirection: "row-reverse" }]}>
        <TextInput
          value={chatDraft}
          onChangeText={(value) => setChatDraft(value.slice(0, CHAT_MAX_LENGTH))}
          placeholder={tr("Write a message…", "اكتب رسالة…")}
          placeholderTextColor="#98A39A"
          multiline
          maxLength={CHAT_MAX_LENGTH}
          accessibilityLabel={tr("Message", "الرسالة")}
          style={[styles.chatInput, rtl && { textAlign: "right", writingDirection: "auto" }]}
        />
        <Pressable accessibilityRole="button" accessibilityLabel={tr("Send message preview", "معاينة إرسال الرسالة")} onPress={sendChat} style={styles.sendButton}>
          <AppIcon name="send" color={palette.white} size={18} />
        </Pressable>
      </View>
      <Txt size={11} color={palette.muted} style={{ textAlign: rtl ? "left" : "right" }}>{chatDraft.length}/1000 · {messageCount} {tr("local messages", "رسائل محلية")}</Txt>
    </View>
  );

  const renderPage = (): React.ReactNode => {
    switch (screen) {
      case "login":
      case "signup":
      case "otp":
      case "forgot":
        return renderAuth();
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
        return renderChat();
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
  authPage: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 27,
    paddingVertical: 24,
    gap: 22,
  },
  authBrand: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 190,
  },
  authHeader: {
    gap: 9,
    alignItems: "flex-start",
  },
  authForm: {
    gap: 14,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  centerLink: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 34,
  },
  authLanguage: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    minHeight: 42,
  },
  otpField: {
    gap: 10,
  },
  otpRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    position: "relative",
    minHeight: 56,
  },
  otpCell: {
    width: 48,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: "#BFCFC2",
    backgroundColor: "rgba(255,255,255,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  otpCellFilled: {
    borderColor: palette.green,
    backgroundColor: palette.white,
  },
  otpHiddenInput: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    opacity: 0,
  },
  chatScreen: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
  },
  chatHistory: {
    flexGrow: 1,
    justifyContent: "flex-end",
    gap: 10,
    paddingVertical: 10,
  },
  chatBubble: {
    maxWidth: "84%",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
    gap: 4,
  },
  chatBubbleMine: {
    alignSelf: "flex-end",
    backgroundColor: "#E1F5E4",
    borderBottomRightRadius: 5,
  },
  chatBubbleOther: {
    alignSelf: "flex-start",
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.line,
    borderBottomLeftRadius: 5,
  },
  chatComposer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 9,
  },
  chatInput: {
    flex: 1,
    minHeight: 48,
    maxHeight: 110,
    borderRadius: 23,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: 15,
    paddingTop: 12,
    fontSize: 14,
    color: palette.text,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.green,
    alignItems: "center",
    justifyContent: "center",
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
