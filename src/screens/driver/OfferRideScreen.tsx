import React from "react";
import { StyleSheet, View } from "react-native";
import { Button, Card, Field, Notice, PageScroll, Txt } from "../../components/primitives";
import { AppIcon } from "../../components/shared";
import { palette, radius } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validateRideOffer } from "../../validation";

export function OfferRideScreen() {
  const { tr, rtl } = useLocale();
  const { previewAction, showNotice } = useNavigation();
  const {
    rideFrom, setRideFrom, rideTo, setRideTo, departure, setDeparture, seatCount, setSeatCount,
    setRidePublishedLocally,
  } = useAppState();
  return (
    <PageScroll>
      <Notice>{tr("Route, fare, and seat rules must be confirmed by the API. Publishing is disabled in this preview.", "يجب تأكيد المسار والأجرة والمقاعد من الواجهة الخلفية. النشر غير متاح في هذه المعاينة.")}</Notice>
      <Card>
        <Field label={tr("Start location", "موقع الانطلاق")} placeholder={tr("Enter a location", "أدخل موقعاً")} value={rideFrom} onChangeText={setRideFrom} />
        <Field label={tr("Destination", "الوجهة")} placeholder={tr("Enter a destination", "أدخل الوجهة")} value={rideTo} onChangeText={setRideTo} />
        <View style={[styles.formRow, rtl && { flexDirection: "row-reverse" }]}>
          <View style={{ flex: 1 }}>
            <Field label={tr("Departure", "المغادرة")} placeholder="Today · 2:30 PM" value={departure} onChangeText={setDeparture} />
          </View>
          <View style={{ width: 104 }}>
            <Field label={tr("Seats", "المقاعد")} placeholder="3" value={seatCount} onChangeText={setSeatCount} keyboardType="number-pad" />
          </View>
        </View>
        <Button title={tr("Add a stop (optional)", "إضافة محطة (اختياري)")} secondary tone="teal" onPress={() => previewAction("Optional stop control shown; route service not connected")} />
      </Card>
      <Card>
        <Txt size={16} weight="700" color={palette.teal}>{tr("Route preview", "معاينة المسار")}</Txt>
        <View style={[styles.routePreview, rtl && { flexDirection: "row-reverse" }]}>
          <AppIcon name="navigate-outline" color={palette.teal} size={22} />
          <View style={{ flex: 1 }}>
            <Txt size={13} weight="700">{rideFrom || tr("Start point", "نقطة الانطلاق")} → {rideTo || tr("Destination", "الوجهة")}</Txt>
            <Txt size={12} color={palette.muted}>{tr("OSRM/Nominatim are not connected", "خدمات OSRM وNominatim غير متصلة")}</Txt>
          </View>
        </View>
      </Card>
      <Button
        tone="teal"
        title={tr("Preview ride", "معاينة الرحلة")}
        onPress={() => {
          const check = validateRideOffer({ from: rideFrom, to: rideTo, seats: seatCount });
          if (!check.ok) {
            showNotice(
              check.reason === "seats"
                ? tr("Enter the number of seats (1 or more).", "أدخل عدد المقاعد (1 أو أكثر).")
                : tr("Add a start and destination first.", "أدخل نقطة الانطلاق والوجهة أولاً."),
            );
            return;
          }
          setRidePublishedLocally(true);
          previewAction("Ride preview saved locally; it was not published");
        }}
      />
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  formRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  routePreview: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: radius.medium,
    backgroundColor: "#F1F7F5",
  },
});
