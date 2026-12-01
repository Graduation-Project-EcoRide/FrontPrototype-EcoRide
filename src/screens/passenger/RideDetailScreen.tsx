import React from "react";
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
import { Avatar, ChoiceChips, InfoRow, PersonRow } from "../../components/shared";
import { shared } from "../../components/sharedStyles";
import { demoOnly } from "../../services/ecoRideApi";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";

export function RideDetailScreen() {
  const { rtl, tr } = useLocale();
  const { go } = useNavigation();
  const { selectedRide, paymentMethod, setPaymentMethod } = useAppState();
  return (
    <PageScroll>
      <Card>
        <View style={[shared.rideTop, rtl && { flexDirection: "row-reverse" }]}>
          <PersonRow avatar={<Avatar initials={selectedRide.initials} size={54} />}>
            <Txt size={18} weight="800">{selectedRide.driver}</Txt>
            <Txt size={13} color={palette.muted}>★ {selectedRide.rating} · {selectedRide.trips} {tr("rides", "رحلة")}</Txt>
          </PersonRow>
          <Chip label={tr("Verified profile", "ملف موثق")} />
        </View>
        <View style={styles.softDivider} />
        <Txt size={13} weight="700" color={palette.muted}>{selectedRide.time}</Txt>
        <RouteLine from={selectedRide.from} to={selectedRide.to} />
        <InfoRow>
          <Txt size={13} color={palette.muted}>{tr("Available seats", "المقاعد المتاحة")}</Txt>
          <Txt size={14} weight="700">{selectedRide.seats}</Txt>
        </InfoRow>
        <InfoRow>
          <Txt size={13} color={palette.muted}>{tr("Estimated fare", "الأجرة التقديرية")}</Txt>
          <Txt size={17} weight="800" color={palette.green}>{selectedRide.price} JOD</Txt>
        </InfoRow>
          <View style={styles.softDivider} />
          <Txt size={14} weight="700" color={palette.teal}>{tr("Payment preference", "طريقة الدفع")}</Txt>
          <ChoiceChips
            options={(["Wallet", "Cash"] as const).map((method) => ({
              value: method,
              label: tr(method, method === "Wallet" ? "المحفظة" : "نقداً"),
            }))}
            value={paymentMethod}
            onSelect={setPaymentMethod}
          />
        <Notice>{tr("Fare and seat availability are example data, not a live quote.", "الأجرة والمقاعد بيانات تجريبية وليست عرضاً مباشراً.")}</Notice>
      </Card>
      <Card>
        <SectionTitle title={tr("Before you request", "قبل إرسال الطلب")} />
        <Txt size={13} color={palette.muted}>
          {tr("A real booking starts as Pending. The seat is reserved only after the driver accepts and the backend confirms the 1 JOD deposit.", "يبدأ الحجز الحقيقي بحالة قيد الانتظار. لا يُحجز المقعد إلا بعد قبول السائق وتأكيد الخادم لخصم 1 دينار.")}
        </Txt>
      </Card>
      <Button
        title={tr("Preview join request", "معاينة طلب الانضمام")}
        onPress={() => {
          go("booking", demoOnly("Join request preview; no booking was submitted"));
        }}
      />
      <Button
        title={tr("Chat after acceptance", "المراسلة بعد القبول")}
        secondary
        disabled
        onPress={() => {}}
      />
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  softDivider: {
    height: 1,
    backgroundColor: palette.line,
  },
});
