import { View } from "react-native";
import { Button, Field, Notice } from "../../components/primitives";
import { demoOnly } from "../../services/ecoRideApi";
import { useLocale } from "../../i18n/LocaleContext";
import { useSession } from "../../state/SessionContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validatePhone, validateResetPassword } from "../../validation";
import { authStyles } from "./authStyles";

export function ForgotView() {
  const { tr } = useLocale();
  const { go, replaceWith, restoreStack, showNotice } = useNavigation();
  const { phone, setPhone } = useSession();
  const {
    setOtp, setOtpPurpose, resetStage, setResetStage, newPassword, setNewPassword,
    confirmPassword, setConfirmPassword, resetReturn, setResetReturn,
  } = useAppState();

  return (
    <View style={authStyles.authForm}>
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
                showNotice(tr("Enter a valid phone number.", "أدخل رقم هاتف صحيحاً."));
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
            textContentType="newPassword"
            autoComplete="new-password"
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <Field
            label={tr("Confirm new password", "تأكيد كلمة المرور الجديدة")}
            placeholder={tr("Re-enter new password", "أعد إدخال كلمة المرور")}
            secureTextEntry
            textContentType="newPassword"
            autoComplete="new-password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
          <Notice>{tr("Use 12+ characters with uppercase and lowercase letters, a number, and a symbol.", "استخدم 12 حرفاً على الأقل مع أحرف كبيرة وصغيرة ورقم ورمز.")}</Notice>
          <Button
            title={tr("Save new password", "حفظ كلمة المرور")}
            onPress={() => {
              if (!validateResetPassword({ newPassword, confirmPassword }).ok) {
                showNotice(tr("Use the required password format and make both fields match.", "استخدم تنسيق كلمة المرور المطلوب وتأكد من تطابق الحقلين."));
                return;
              }
              setResetStage(0);
              setNewPassword("");
              setConfirmPassword("");
              const notice = demoOnly("Password reset previewed; no account was changed");
              if (resetReturn) {
                // Opened from Security: stay signed in and go back there, with the history restored.
                setResetReturn(null);
                restoreStack(resetReturn, notice);
              } else {
                replaceWith("login", notice);
              }
            }}
          />
        </>
      )}
      <Notice>{tr("Password recovery is not connected to an authentication provider.", "استعادة كلمة المرور غير مرتبطة بمزوّد مصادقة.")}</Notice>
    </View>
  );
}
