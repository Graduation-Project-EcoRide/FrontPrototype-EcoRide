import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Card, Notice, PageScroll, SectionTitle, Txt } from "../../components/primitives";
import { AppIcon, Avatar, PersonRow, SettingRow } from "../../components/shared";
import { demoOnly } from "../../services/ecoRideApi";
import { palette, radius } from "../../theme";
import { useToggleLanguage } from "../../hooks/useToggleLanguage";
import { useLocale } from "../../i18n/LocaleContext";
import { useSession } from "../../state/SessionContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { getInitials } from "../../utils";

export function SettingsScreen() {
  const { tr, rtl } = useLocale();
  const { go, previewAction, setHistory, setNotice, setScreen } = useNavigation();
  const { userName, phone, isDriver, setIsDriver } = useSession();
  const { setShowLogoutConfirm } = useAppState();
  const toggleLanguage = useToggleLanguage();

  const toggleDriver = () => {
    const nextDriver = !isDriver;
    setIsDriver(nextDriver);
    setHistory([]);
    setNotice(demoOnly("Role switch shown for preview; driver approval is not verified"));
    setScreen(nextDriver ? "driverHome" : "home");
  };

  return (
    <PageScroll>
      <View>
        <Txt size={24} weight="800" color={palette.teal}>{tr("Settings", "الإعدادات")}</Txt>
        <Txt size={14} color={palette.muted}>{tr("Account, language, and role", "الحساب واللغة والدور")}</Txt>
      </View>
      <Card onPress={() => go("profile")}>
        <PersonRow avatar={<Avatar initials={getInitials(userName, 2)} size={52} />} trailing={<AppIcon name={rtl ? "chevron-back" : "chevron-forward"} color={palette.muted} />}>
          <Txt size={17} weight="800">{userName}</Txt>
          <Txt size={13} color={palette.muted}>{phone || "+962 00 000 0000"}</Txt>
        </PersonRow>
      </Card>
      <SectionTitle title={tr("Preferences", "التفضيلات")} />
      <SettingRow
        icon="language-outline"
        title={tr("Language", "اللغة")}
        detail={rtl ? "العربية · RTL" : "English · LTR"}
        onPress={toggleLanguage}
      />
      <SettingRow
        icon="swap-horizontal-outline"
        title={tr("Switch role", "تبديل الدور")}
        detail={isDriver ? tr("Driver preview", "معاينة السائق") : tr("Passenger preview", "معاينة الراكب")}
        onPress={toggleDriver}
      />
      <SettingRow
        icon="car-sport-outline"
        title={tr("Apply to drive", "التقديم كسائق")}
        detail={tr("Vehicle and document details", "بيانات المركبة والوثائق")}
        onPress={() => go("driverApply")}
      />
      <SettingRow
        icon="wallet-outline"
        title={tr("Wallet", "المحفظة")}
        detail={tr("Balance and activity", "الرصيد والنشاط")}
        onPress={() => go("wallet")}
      />
      <SettingRow
        icon="time-outline"
        title={tr("Ride history", "سجل الرحلات")}
        detail={tr("Past bookings and offered rides", "الحجوزات والرحلات السابقة")}
        onPress={() => go("history")}
      />
      <SettingRow
        icon="notifications-outline"
        title={tr("Notifications", "الإشعارات")}
        detail={tr("Example activity", "نشاط تجريبي")}
        onPress={() => go("alerts")}
      />
      <SettingRow
        icon="location-outline"
        title={tr("Location services", "خدمات الموقع")}
        detail={tr("Permission requested only when needed", "يُطلب الإذن عند الحاجة فقط")}
        onPress={() => previewAction("Location permission has not been requested in this preview")}
      />
      <SettingRow
        icon="lock-closed-outline"
        title={tr("Password & security", "كلمة المرور والأمان")}
        detail={tr("Password, sessions, and security", "كلمة المرور والجلسات والأمان")}
        onPress={() => go("security")}
      />
      <SettingRow
        icon="help-circle-outline"
        title={tr("Help & support", "المساعدة والدعم")}
        detail={tr("Send a support request", "إرسال طلب دعم")}
        onPress={() => go("support")}
      />
      <Notice>{tr("Driver access and account settings require server confirmation in production.", "يتطلب تفعيل السائق وإعدادات الحساب تأكيد الخادم في النسخة الفعلية.")}</Notice>
      <View style={styles.logoutSection}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr("Log out", "تسجيل الخروج")}
          onPress={() => setShowLogoutConfirm(true)}
          style={[styles.logoutButton, rtl && { flexDirection: "row-reverse" }]}
        >
          <View style={styles.logoutIcon}>
            <AppIcon name="log-out-outline" color={palette.danger} />
          </View>
          <Txt size={15} weight="700" color={palette.danger}>
            {tr("Log out", "تسجيل الخروج")}
          </Txt>
        </Pressable>
      </View>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  logoutSection: {
    marginTop: 8,
  },
  logoutButton: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
    borderRadius: radius.medium,
    backgroundColor: palette.dangerSoft,
    borderWidth: 1,
    borderColor: "#F0C9C4",
  },
  logoutIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: palette.white,
    alignItems: "center",
    justifyContent: "center",
  },
});
