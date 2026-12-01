import React, { useRef } from "react";
import { Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { Button, Field, Notice, Txt } from "../../components/primitives";
import { AppIcon, BrandMark, DemoBadge } from "../../components/shared";
import { OTP_CODE_LENGTH } from "../../constants";
import { demoOnly } from "../../services/ecoRideApi";
import { palette } from "../../theme";
import { useOtpTimer } from "../../hooks/useOtpTimer";
import { useToggleLanguage } from "../../hooks/useToggleLanguage";
import { useLocale } from "../../i18n/LocaleContext";
import { DEFAULT_USER_NAME, useSession } from "../../state/SessionContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import {
  validateLogin,
  validateOtp,
  validatePhone,
  validateResetPassword,
  validateSignup,
} from "../../validation";

export function AuthScreen() {
  const { tr, rtl } = useLocale();
  const {
    screen, back, go, setNotice, previewAction, setScreen, setHistory, notice,
  } = useNavigation();
  const { phone, setPhone, setUserName, isDriver } = useSession();
  const {
    resetStage, password, setPassword, setResetStage, fullName, setFullName, setOtpPurpose,
    setOtp, otp, newPassword, setNewPassword, confirmPassword, setConfirmPassword, otpPurpose,
  } = useAppState();
  const toggleLanguage = useToggleLanguage();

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

  return (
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
}

const styles = StyleSheet.create({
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
});
