import React, { useRef } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Button, Notice, Txt } from "../../components/primitives";
import { OTP_CODE_LENGTH } from "../../constants";
import { demoOnly } from "../../services/ecoRideApi";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { DEFAULT_USER_NAME, useSession } from "../../state/SessionContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validateOtp } from "../../validation";
import type { OtpTimer } from "../../hooks/useOtpTimer";
import { authStyles } from "./authStyles";

export function OtpView({ timer }: { timer: OtpTimer }) {
  const { tr } = useLocale();
  const { replaceWith, showNotice, clearNotice, previewAction } = useNavigation();
  const { setUserName } = useSession();
  const { fullName, setPassword, otp, setOtp, otpPurpose, setResetStage } = useAppState();
  const { resendSeconds, expirySeconds: otpExpirySeconds, restart: restartOtpTimer } = timer;
  const otpInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const submitOtp = () => {
    const otpCheck = validateOtp({ code: otp, expirySeconds: otpExpirySeconds });
    if (!otpCheck.ok) {
      showNotice(
        otpCheck.reason === "expired"
          ? tr("This preview code expired. Resend to restart the timer.", "انتهت صلاحية الرمز التجريبي. أعد الإرسال لإعادة تشغيل المؤقت.")
          : tr("Enter the 5-digit preview code.", "أدخل الرمز التجريبي المكوّن من 5 أرقام."),
      );
      return;
    }
    clearNotice();
    if (otpPurpose === "forgot") {
      setResetStage(2);
      replaceWith("forgot");
      return;
    }
    setUserName(fullName.trim() || DEFAULT_USER_NAME);
    setPassword("");
    setOtp("");
    replaceWith("home", demoOnly("Registration flow previewed; account was not created"));
  };

  return (
    <View style={authStyles.authForm}>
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
      <View style={authStyles.centerLink}>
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
          style={authStyles.centerLink}
        >
          <Txt size={14} weight="700" color={palette.green}>
            {tr("Resend code", "إعادة إرسال الرمز")}
          </Txt>
        </Pressable>
      ) : null}
      <Notice>{tr("Demo preview: any five digits continue locally; no OTP was verified.", "معاينة تجريبية: أي خمسة أرقام تتابع محلياً؛ لم يتم التحقق من رمز فعلي.")}</Notice>
    </View>
  );
}

const styles = StyleSheet.create({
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
    borderColor: palette.borderOtp,
    backgroundColor: palette.whiteGlass50,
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
