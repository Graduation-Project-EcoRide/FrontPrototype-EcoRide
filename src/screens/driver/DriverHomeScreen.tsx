import { StyleSheet, View } from "react-native";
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
import { AppIcon, InfoRow, useGreeting, WalletCard } from "../../components/shared";
import { shared } from "../../components/sharedStyles";
import { errorMessage } from "../../api/errors";
import { formatDateTime, formatMoney } from "../../api/format";
import { rideStatusLabel, useUpcomingRides } from "../../driver/rides";
import { DriverStatusBanner } from "../../driver/DriverStatusBanner";
import { useWallet } from "../../wallet/useWallet";
import { MaintenanceBanner } from "../../notifications/MaintenanceBanner";
import { PendingRatings } from "../../payments";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";

export function DriverHomeScreen() {
  const { rtl, tr } = useLocale();
  const { go, tabTo } = useNavigation();
  const { setDriverRideId, setRidePlanFor } = useAppState();
  const greeting = useGreeting();
  const { rides, error } = useUpcomingRides();
  const { wallet } = useWallet();
  return (
    <PageScroll>
      <View style={[shared.greetingRow, rtl && { flexDirection: "row-reverse" }]}>
        <View style={{ flex: 1 }}>
          <Txt size={13} color={palette.muted}>{greeting}</Txt>
          <Txt size={23} weight="800" color={palette.teal}>{tr("Your rides", "رحلاتك")}</Txt>
        </View>
      </View>
      <MaintenanceBanner />
      <PendingRatings />
      <DriverStatusBanner />
      <WalletCard>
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
          onPress={() => {
            setRidePlanFor("offer");
            go("ridePickStart");
          }}
          icon={<AppIcon name="add-circle-outline" color={palette.white} size={19} />}
        />
        <Txt size={13} color={palette.muted}>{tr("Choose the route on the map, the time and the seats, then publish.", "اختر المسار على الخريطة والوقت والمقاعد ثم انشر.")}</Txt>
      </Card>
      <SectionTitle title={tr("My rides", "رحلاتي")} action={tr("Manage requests", "إدارة الطلبات")} onAction={() => tabTo("requests")} />
      {error && rides === null ? <Notice>{errorMessage(error, tr)}</Notice> : null}
      {rides?.length === 0 ? <Txt size={13} color={palette.muted}>{tr("You have no upcoming rides. Create one above.", "ليس لديك رحلات قادمة. أنشئ رحلة من الأعلى.")}</Txt> : null}
      {(rides ?? []).map((ride) => (
        <Card key={ride.id} style={styles.driverRideCard}>
          <View style={[shared.rideTop, rtl && { flexDirection: "row-reverse" }]}>
            <Chip label={rideStatusLabel(ride.status ?? "available", tr)} tone={ride.status === "full" ? "amber" : "teal"} />
            <Txt size={13} weight="700" color={palette.teal}>{ride.departureAt ? formatDateTime(ride.departureAt, rtl) : ""}</Txt>
          </View>
          <RouteLine from={ride.startAddress ?? ""} to={ride.endAddress ?? ""} />
          <InfoRow>
            <Txt size={12} color={palette.muted}>{tr(`${ride.seatsAvailable} of ${ride.seatsTotal} seats free`, `${ride.seatsAvailable} من ${ride.seatsTotal} مقاعد شاغرة`)}</Txt>
            <Button title={tr("Open", "فتح")} compact secondary tone="teal" onPress={() => { setDriverRideId(ride.id ?? null); go("driverRide"); }} />
          </InfoRow>
        </Card>
      ))}
      <Button
        title={tr("Open accepted-ride messages", "فتح رسائل الرحلة المقبولة")}
        secondary
        tone="teal"
        onPress={() => go("chat")}
        icon={<AppIcon name="chatbubble-outline" color={palette.teal} size={17} />}
      />
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  driverRideCard: {
    borderLeftWidth: 4,
    borderLeftColor: palette.teal,
  },
});
