import { View } from "react-native";
import { Button, Field, Notice } from "../../components/primitives";
import { useLocale } from "../../i18n/LocaleContext";
import { useSession } from "../../state/SessionContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validateSignup } from "../../validation";
import { authStyles } from "./authStyles";

export function SignupView() {
  const { tr } = useLocale();
  const { go, showNotice, clearNotice } = useNavigation();
  const { phone, setPhone } = useSession();
  const { fullName, setFullName, password, setPassword, setOtp, setOtpPurpose } = useAppState();

  return (
    <View style={authStyles.authForm}>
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
        placeholder={tr("12+ characters", "12 حرفاً على الأقل")}
        secureTextEntry
        textContentType="newPassword"
        autoComplete="new-password"
        value={password}
        onChangeText={setPassword}
      />
      <Button
        title={tr("Continue", "متابعة")}
        onPress={() => {
          if (!validateSignup({ fullName, phone, password }).ok) {
            showNotice(
                  tr(
                    "Complete all fields; the password needs 12+ characters with uppercase and lowercase letters, a number, and a symbol.",
                    "أكمل الحقول؛ تحتاج كلمة المرور إلى 12 حرفاً على الأقل مع أحرف كبيرة وصغيرة ورقم ورمز.",
                  ),
                );
            return;
          }
          setOtpPurpose("signup");
          setOtp("");
          clearNotice();
          go("otp");
        }}
      />
      <Notice>{tr("Preview only: OTP delivery is not configured, so no code is sent.", "معاينة فقط: لم يتم إعداد إرسال الرمز، لذلك لن يُرسل رمز.")}</Notice>
    </View>
  );
}
