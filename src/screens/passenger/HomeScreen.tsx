import { Pressable, StyleSheet, View } from "react-native";
import {
  Button,
  Card,
  Chip,
  PageScroll,
  RouteLine,
  SectionTitle,
  Txt,
} from "../../components/primitives";
import {
  AppIcon,
  Avatar,
  DemoBadge,
  InfoRow,
  PersonRow,
  WalletCard,
} from "../../components/shared";
import { shared } from "../../components/sharedStyles";
import { sampleBookings } from "../../fixtures";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useSession } from "../../state/SessionContext";
import { useNavigation } from "../../state/NavigationContext";
import { formatMoney } from "../../api/format";
import { useWallet } from "../../wallet/useWallet";
import { MaintenanceBanner } from "../../notifications/MaintenanceBanner";
import { UnreadDot } from "../../notifications/UnreadDot";
import { getInitials, greetingPeriod } from "../../utils";

/** The greeting for the Jordan time of day (UC-ER-02 opens Home; DI-13). */
function useGreeting() {
  const { tr } = useLocale();
  const period = greetingPeriod(new Date());
  return period === "morning" ? tr("Good morning,", "صباح الخير،") : period === "afternoon" ? tr("Good afternoon,", "مساء الخير،") : tr("Good evening,", "مساء الخير،");
}

export function HomeScreen() {
  const { rtl, tr } = useLocale();
  const { go, previewAction, tabTo } = useNavigation();
  const { userName } = useSession();
  const greeting = useGreeting();
  const { wallet } = useWallet();
  return (
    <PageScroll>
      <View style={[shared.greetingRow, rtl && { flexDirection: "row-reverse" }]}>
        <View style={{ flex: 1 }}>
          <Txt size={13} color={palette.muted}>
            {greeting}
          </Txt>
          <Txt size={23} weight="800" color={palette.teal}>
            {userName.split(" ")[0]}
          </Txt>
        </View>
        <Pressable
          accessibilityLabel={tr("Notifications", "الإشعارات")}
          accessibilityRole="button"
          onPress={() => go("alerts")}
          style={shared.iconButton}
        >
          <AppIcon name="notifications-outline" />
          <UnreadDot />
        </Pressable>
      </View>
      <MaintenanceBanner />
      <WalletCard>
        <InfoRow>
          <View style={{ flex: 1 }}>
            <Txt size={12} weight="600" color={palette.onGreen}>
              {tr("AVAILABLE BALANCE", "الرصيد المتاح")}
            </Txt>
            <Txt size={27} weight="800" color={palette.white}>
              {wallet ? formatMoney(wallet.available, tr) : "—"}
            </Txt>
          </View>
          <View style={styles.walletIcon}>
            <AppIcon name="wallet-outline" color={palette.green} size={21} />
          </View>
        </InfoRow>
        <Button
          title={tr("Charge account", "شحن المحفظة")}
          secondary
          onPress={() => go("wallet")}
          icon={<AppIcon name="add-circle-outline" color={palette.green} size={18} />}
        />
      </WalletCard>
      <DemoBadge />
      <SectionTitle
        title={tr("Booked rides", "الرحلات المحجوزة")}
        action={tr("View all", "عرض الكل")}
        onAction={() => go("history")}
      />
      {sampleBookings.map((booking) => (
        <Card key={booking.driver}>
          <View style={[shared.rideTop, rtl && { flexDirection: "row-reverse" }]}>
            <PersonRow avatar={<Avatar initials={getInitials(booking.driver)} />}>
              <Txt size={17} weight="700">
                {booking.driver}
              </Txt>
              <Txt size={12} color={palette.muted}>
                ★ {booking.rating} · {tr(`Seats ${booking.seats}`, `المقاعد ${booking.seats}`)}
              </Txt>
            </PersonRow>
            <Chip label={booking.status === "Pending" ? tr("Pending", "قيد الانتظار") : tr("Booked", "محجوزة")} tone={booking.status === "Pending" ? "amber" : "green"} />
          </View>
          <Chip label={booking.co2} />
          <RouteLine from={`${booking.time} · ${booking.from}`} to={booking.to} />
          <View style={[shared.buttonRow, rtl && { flexDirection: "row-reverse" }]}>
            <Button
              title={booking.status === "Pending" ? tr("Chat after acceptance", "المراسلة بعد القبول") : tr("Message driver", "مراسلة السائق")}
              compact
              secondary
              disabled={booking.status === "Pending"}
              onPress={() => booking.status === "Pending" ? undefined : go("chat")}
              icon={<AppIcon name="chatbubble-outline" color={palette.green} size={16} />}
            />
            <Button
              title={tr("Cancel", "إلغاء")}
              compact
              secondary
              onPress={() => previewAction("Cancellation preview; backend outcome not available")}
            />
          </View>
        </Card>
      ))}
      <Button
        title={tr("Find a ride", "ابحث عن رحلة")}
        onPress={() => tabTo("rides")}
        icon={<AppIcon name="search-outline" color={palette.white} size={18} />}
      />
      <Button
        title={tr("View ride history", "عرض سجل الرحلات")}
        secondary
        onPress={() => go("history")}
      />
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  walletIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.mint,
    alignItems: "center",
    justifyContent: "center",
  },
});
