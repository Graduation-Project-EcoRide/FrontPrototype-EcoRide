import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Card, Notice, PageScroll, Txt } from "../../components/primitives";
import { AppIcon, SettingRow } from "../../components/shared";
import { shared } from "../../components/sharedStyles";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";

export function SecurityScreen() {
  const { tr, rtl } = useLocale();
  const { go, history, previewAction } = useNavigation();
  const { setResetStage, setResetReturn, twoFactorPreview, setTwoFactorPreview } = useAppState();
  return (
    <PageScroll>
      <Card>
        <SettingRow
          icon="lock-closed-outline"
          title={tr("Change password", "تغيير كلمة المرور")}
          detail={tr("Use the password reset flow", "استخدم خطوات إعادة تعيين كلمة المرور")}
          onPress={() => {
            setResetStage(0);
            // Remember where to return to: Save and Back end the flow on this screen, signed in.
            setResetReturn([...history, "security"]);
            go("forgot");
          }}
        />
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: twoFactorPreview }}
          onPress={() => {
            setTwoFactorPreview((current) => !current);
            previewAction("Two-factor preference previewed; server setting unchanged");
          }}
          style={[styles.securityToggle, rtl && { flexDirection: "row-reverse" }]}
        >
          <View style={shared.settingIcon}><AppIcon name="shield-checkmark-outline" color={palette.green} /></View>
          <View style={{ flex: 1 }}>
            <Txt size={14} weight="700">{tr("Two-factor authentication", "المصادقة الثنائية")}</Txt>
            <Txt size={12} color={palette.muted}>{tr("Preference preview only", "معاينة للتفضيل فقط")}</Txt>
          </View>
          <View style={[styles.switchTrack, twoFactorPreview && styles.switchTrackOn]}>
            <View style={[styles.switchKnob, twoFactorPreview && styles.switchKnobOn]} />
          </View>
        </Pressable>
        <SettingRow
          icon="phone-portrait-outline"
          title={tr("Active sessions", "الجلسات النشطة")}
          detail={tr("Session details unavailable", "تفاصيل الجلسات غير متاحة")}
          onPress={() => previewAction("Session list is unavailable without authentication API")}
        />
      </Card>
      <Notice>{tr("Never share your password or verification code. Session status and security changes must be confirmed by the authentication service.", "لا تشارك كلمة المرور أو رمز التحقق. يجب تأكيد حالة الجلسة وتغييرات الأمان من خدمة المصادقة.")}</Notice>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  securityToggle: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  switchTrack: {
    width: 48,
    height: 27,
    borderRadius: 14,
    backgroundColor: "#D4DCD5",
    padding: 3,
    justifyContent: "center",
  },
  switchTrackOn: {
    backgroundColor: "#B9EBC2",
  },
  switchKnob: {
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: palette.white,
  },
  switchKnobOn: {
    alignSelf: "flex-end",
    backgroundColor: palette.green,
  },
});
