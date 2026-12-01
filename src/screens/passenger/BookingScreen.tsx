import React from "react";
import { StyleSheet, View } from "react-native";
import { Button, Card, Notice, PageScroll, RouteLine, Txt } from "../../components/primitives";
import { AppIcon, InfoRow } from "../../components/shared";
import { integrationStatus } from "../../services/ecoRideApi";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";

export function BookingScreen() {
  const { tr } = useLocale();
  const { go, tabTo } = useNavigation();
  const { selectedRide, paymentMethod } = useAppState();
  return (
    <PageScroll>
      <Card>
        <View style={styles.previewStatus}>
          <View style={styles.previewStatusIcon}><AppIcon name="time-outline" color={palette.warning} size={25} /></View>
          <View style={{ flex: 1 }}>
            <Txt size={18} weight="800" color={palette.warning}>{tr("Pending · preview only", "قيد الانتظار · معاينة فقط")}</Txt>
            <Txt size={13} color={palette.muted}>{tr("No request was sent to a driver.", "لم يُرسل طلب إلى أي سائق.")}</Txt>
          </View>
        </View>
        <RouteLine from={selectedRide.from} to={selectedRide.to} />
        <InfoRow>
          <Txt size={13} color={palette.muted}>{tr("Driver", "السائق")}</Txt>
          <Txt size={14} weight="700">{selectedRide.driver}</Txt>
        </InfoRow>
        <InfoRow>
          <Txt size={13} color={palette.muted}>{tr("Payment preference", "طريقة الدفع")}</Txt>
          <Txt size={14} weight="700">{tr(`${paymentMethod} · preview`, paymentMethod === "Wallet" ? "المحفظة · معاينة" : "نقداً · معاينة")}</Txt>
        </InfoRow>
        <Notice>{integrationStatus.message}</Notice>
      </Card>
      <Button title={tr("Open wallet", "فتح المحفظة")} secondary onPress={() => go("wallet")} />
      <Button title={tr("Back to rides", "العودة للرحلات")} onPress={() => tabTo("rides")} />
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  previewStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  previewStatusIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: palette.warningSoft,
    alignItems: "center",
    justifyContent: "center",
  },
});
