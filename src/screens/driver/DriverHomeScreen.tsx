import { Pressable, StyleSheet, View } from "react-native";
import {
  Button,
  Card,
  Chip,
  Notice,
  PageScroll,
  RouteLine,
  SectionTitle,
  Txt,
} from "../../components/primitives";
import { AppIcon, InfoRow, WalletCard } from "../../components/shared";
import { shared } from "../../components/sharedStyles";
import { formatMoney } from "../../api/format";
import { useWallet } from "../../wallet/useWallet";
import { MaintenanceBanner } from "../../notifications/MaintenanceBanner";
import { UnreadDot } from "../../notifications/UnreadDot";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";

export function DriverHomeScreen() {
  const { rtl, tr } = useLocale();
  const { go, tabTo, previewAction } = useNavigation();
  const { ridePublishedLocally } = useAppState();
  const { wallet } = useWallet();
  return (
    <PageScroll>
      <View style={[shared.greetingRow, rtl && { flexDirection: "row-reverse" }]}>
        <View style={{ flex: 1 }}>
          <Txt size={13} color={palette.muted}>{tr("Driver preview", "معاينة السائق")}</Txt>
          <Txt size={23} weight="800" color={palette.teal}>{tr("Your rides", "رحلاتك")}</Txt>
        </View>
        <Pressable accessibilityLabel={tr("Notifications", "الإشعارات")} onPress={() => go("alerts")} style={shared.iconButton}>
          <AppIcon name="notifications-outline" color={palette.teal} />
          <UnreadDot />
        </Pressable>
      </View>
      <MaintenanceBanner />
      <WalletCard tone="teal">
        <Txt size={12} weight="600" color={palette.onTeal}>{tr("AVAILABLE BALANCE", "الرصيد المتاح")}</Txt>
        <InfoRow>
          <Txt size={29} weight="800" color={palette.white}>{wallet ? formatMoney(wallet.available, tr) : "—"}</Txt>
          <AppIcon name="wallet-outline" color={palette.onTeal} size={24} />
        </InfoRow>
        <Button
          title={tr("Charge account", "شحن المحفظة")}
          secondary
          tone="teal"
          onPress={() => go("wallet")}
          icon={<AppIcon name="add-circle-outline" color={palette.teal} size={18} />}
        />
      </WalletCard>
      <Card>
        <Button
          title={tr("Create new ride", "إنشاء رحلة جديدة")}
          tone="teal"
          onPress={() => go("offerRide")}
          icon={<AppIcon name="add-circle-outline" color={palette.white} size={19} />}
        />
        <Txt size={13} color={palette.muted}>{tr("Set up a scheduled route and review it before publishing.", "جهّز مساراً مجدولاً وراجعه قبل النشر.")}</Txt>
      </Card>
      <SectionTitle title={tr("My rides", "رحلاتي")} action={tr("Manage requests", "إدارة الطلبات")} onAction={() => tabTo("requests")} />
      <Card style={styles.driverRideCard}>
        <View style={[shared.rideTop, rtl && { flexDirection: "row-reverse" }]}>
          <Chip label={tr(ridePublishedLocally ? "Local preview" : "Active · sample", ridePublishedLocally ? "معاينة محلية" : "نشطة · مثال")} tone="teal" />
          <Txt size={13} weight="700" color={palette.teal}>45.00 JOD</Txt>
        </View>
        <RouteLine from="Downtown Station" to="Northtown Mall" />
        <InfoRow>
          <Txt size={12} color={palette.muted}>{tr("3 seats available · Today, 2:30 PM", "3 مقاعد متاحة · اليوم، 2:30 م")}</Txt>
          <Button title={tr("Manage", "إدارة")} compact secondary tone="teal" onPress={() => tabTo("requests")} />
        </InfoRow>
        <Button title={tr("Preview start ride", "معاينة بدء الرحلة")} compact tone="teal" onPress={() => previewAction("Start-ride action previewed; trip state not changed")} />
      </Card>
      <Button
        title={tr("Open accepted-ride messages", "فتح رسائل الرحلة المقبولة")}
        secondary
        tone="teal"
        onPress={() => go("chat")}
        icon={<AppIcon name="chatbubble-outline" color={palette.teal} size={17} />}
      />
      <Notice>{tr("Driver tools are a prototype. Approval, wallet reserve, seat count, and ride status must come from the backend.", "أدوات السائق نموذج أولي. يجب أن تأتي الموافقة والرصيد والمقاعد وحالة الرحلة من الخادم.")}</Notice>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  driverRideCard: {
    borderLeftWidth: 4,
    borderLeftColor: palette.teal,
  },
});
