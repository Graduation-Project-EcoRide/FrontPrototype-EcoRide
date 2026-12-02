import { Pressable, View } from "react-native";
import { Button, Field, Notice, Txt } from "../../components/primitives";
import { DemoBadge } from "../../components/shared";
import { demoOnly } from "../../services/ecoRideApi";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useSession } from "../../state/SessionContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validateLogin } from "../../validation";
import { authStyles } from "./authStyles";

export function LoginView() {
  const { tr } = useLocale();
  const { go, replaceWith, showNotice } = useNavigation();
  const { phone, setPhone, isDriver } = useSession();
  const { password, setPassword, setResetStage, setResetReturn } = useAppState();

  const login = () => {
    if (!validateLogin({ phone, password }).ok) {
      showNotice(
        tr(
          "Enter a phone number and a password with at least 6 characters.",
          "أدخل رقم هاتف وكلمة مرور من 6 أحرف على الأقل.",
        ),
      );
      return;
    }
    setPassword("");
    replaceWith(isDriver ? "driverHome" : "home", demoOnly("Local demo session opened"));
  };

  return (
    <View style={authStyles.authForm}>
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
        autoComplete="current-password"
      />
      <Button title={tr("Login", "تسجيل الدخول")} onPress={login} />
      <Pressable
        onPress={() => {
          setResetStage(0);
          setResetReturn(null); // the logged-out flow ends on Login
          go("forgot");
        }}
        style={authStyles.centerLink}
      >
        <Txt size={14} weight="600" color={palette.teal}>
          {tr("Forgot password?", "هل نسيت كلمة المرور؟")}
        </Txt>
      </Pressable>
      <Pressable onPress={() => go("signup")} style={authStyles.centerLink}>
        <Txt size={15} weight="700" color={palette.text}>
          {tr("Sign up", "إنشاء حساب")}
        </Txt>
      </Pressable>
      <Notice>{tr("The real service locks sign-in for 10 minutes after five failed attempts; lock status requires the backend.", "يقفل النظام الفعلي تسجيل الدخول 10 دقائق بعد خمس محاولات فاشلة؛ حالة القفل تتطلب الخادم.")}</Notice>
      <DemoBadge />
    </View>
  );
}
