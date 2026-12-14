import { useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import type { Place } from "../../api/geo";
import { errorMessage } from "../../api/errors";
import { estimateFare, formatDateTime, formatMoney } from "../../api/format";
import { Button, Card, Field, Notice, Txt } from "../../components/primitives";
import { AppIcon } from "../../components/shared";
import { DateTimeField } from "../../components/DateTimeField";
import { RideMap } from "../../components/RideMap";
import { MAX_RIDE_STOPS, RIDE_MAX_LEAD_MS, RIDE_MIN_LEAD_MS } from "../../constants";
import { useLocale } from "../../i18n/LocaleContext";
import { PlaceField } from "../../places/PlaceField";
import { usePlannedRoute } from "../../places/usePlannedRoute";
import { usePublicSettings } from "../../settings/SettingsContext";
import { palette, radius } from "../../theme";
import type { RideDraft } from "../../types";

/**
 * The fields of a ride (create and edit): start, up to 5 stops in order, destination, departure (90 minutes to 7 days
 * ahead), seats (1 to the vehicle's capacity minus 1), and the route preview with its distance, time and estimated fare.
 * `onlySeats` is an edit after a passenger was accepted: the places and the time are fixed and the seats can only grow.
 */
export function RideForm({
  draft,
  onChange,
  maxSeats,
  vehicleType,
  onlySeats = false,
  minSeats = 1,
}: {
  draft: RideDraft;
  onChange: (draft: RideDraft) => void;
  maxSeats: number;
  vehicleType: "electric" | "hybrid";
  onlySeats?: boolean;
  minSeats?: number;
}) {
  const { tr, rtl } = useLocale();
  const settings = usePublicSettings();
  const [now] = useState(() => Date.now());
  const set = (changes: Partial<RideDraft>) => onChange({ ...draft, ...changes });

  const stopsChosen = draft.stops.filter((stop): stop is Place => stop !== null);
  const chosen = draft.start && draft.end && stopsChosen.length === draft.stops.length ? [draft.start, ...stopsChosen, draft.end] : null;
  const planned = usePlannedRoute(chosen);
  const rate = settings?.ratesPerKm[vehicleType];

  return (
    <>
      <Card>
        {onlySeats ? (
          <Notice>{tr("A passenger was accepted, so the route and the time are fixed. You can only add seats. To change anything else, cancel the ride and create a new one.", "تم قبول راكب، لذلك المسار والوقت ثابتان. يمكنك زيادة المقاعد فقط. لتغيير أي شيء آخر ألغِ الرحلة وأنشئ رحلة جديدة.")}</Notice>
        ) : null}
        <PlaceField label={tr("Start location", "موقع الانطلاق")} value={draft.start} onChange={(start) => set({ start })} disabled={onlySeats} />
        {draft.stops.map((stop, index) => (
          <PlaceField
            key={index}
            label={tr(`Stop ${index + 1}`, `المحطة ${index + 1}`)}
            value={stop}
            onChange={(place) => set({ stops: draft.stops.map((current, at) => (at === index ? place : current)) })}
            onRemove={() => set({ stops: draft.stops.filter((_, at) => at !== index) })}
            disabled={onlySeats}
          />
        ))}
        {!onlySeats && draft.stops.length < MAX_RIDE_STOPS ? (
          <Button title={tr("Add a stop (optional)", "إضافة محطة (اختياري)")} secondary tone="teal" onPress={() => set({ stops: [...draft.stops, null] })} />
        ) : null}
        <PlaceField label={tr("Destination", "الوجهة")} value={draft.end} onChange={(end) => set({ end })} disabled={onlySeats} />
        <View style={[styles.formRow, rtl && { flexDirection: "row-reverse" }]}>
          <View style={{ flex: 1 }}>
            {onlySeats ? (
              <View style={{ gap: 4 }}>
                <Txt size={13} weight="600" color={palette.muted}>{tr("Departure", "المغادرة")}</Txt>
                <Txt size={15}>{draft.departureAt ? formatDateTime(draft.departureAt.toISOString(), rtl) : "—"}</Txt>
              </View>
            ) : (
              <DateTimeField
                label={tr("Departure", "المغادرة")}
                value={draft.departureAt}
                onChange={(departureAt) => set({ departureAt })}
                placeholder={tr("Choose date and time", "اختر التاريخ والوقت")}
                minimumDate={new Date(now + RIDE_MIN_LEAD_MS)}
                maximumDate={new Date(now + RIDE_MAX_LEAD_MS)}
              />
            )}
          </View>
          <View style={{ width: 104 }}>
            <Field label={tr("Seats", "المقاعد")} placeholder="3" value={draft.seats} onChangeText={(seats) => set({ seats })} keyboardType="number-pad" maxLength={1} />
          </View>
        </View>
        <Txt size={12} color={palette.muted}>
          {onlySeats
            ? tr(`Seats: ${minSeats} to ${maxSeats} (more than now, at most the vehicle's seats minus the driver).`, `المقاعد: من ${minSeats} إلى ${maxSeats} (أكثر من الحالي وبحد أقصى مقاعد المركبة ناقص السائق).`)
            : tr(`Seats for passengers: 1 to ${maxSeats} (your vehicle's seats minus you). Leave 90 minutes to 7 days before departure.`, `مقاعد الركاب: من 1 إلى ${maxSeats} (مقاعد مركبتك ناقص السائق). المغادرة بعد 90 دقيقة إلى 7 أيام من الآن.`)}
        </Txt>
      </Card>
      <Card>
        <Txt size={16} weight="700" color={palette.teal}>{tr("Route preview", "معاينة المسار")}</Txt>
        {chosen === null ? (
          <Txt size={13} color={palette.muted}>{tr("Choose the start, every stop and the destination to see the route.", "اختر الانطلاق وكل محطة والوجهة لعرض المسار.")}</Txt>
        ) : planned.error ? (
          <>
            {/* The pins only: no straight line stands in for a route that could not be found */}
            <RideMap start={draft.start} end={draft.end} stops={stopsChosen} />
            <Notice>{errorMessage(planned.error, tr)}</Notice>
          </>
        ) : planned.route === null ? (
          <>
            <RideMap start={draft.start} end={draft.end} stops={stopsChosen} />
            <View style={[styles.route, rtl && { flexDirection: "row-reverse" }]}>
              <ActivityIndicator color={palette.teal} />
              <Txt size={13} color={palette.muted}>{tr("Finding the route…", "جارٍ إيجاد المسار…")}</Txt>
            </View>
          </>
        ) : (
          <>
            <RideMap start={draft.start} end={draft.end} stops={stopsChosen} route={planned.route.coordinates} />
            <View style={[styles.route, rtl && { flexDirection: "row-reverse" }]}>
              <AppIcon name="navigate-outline" color={palette.teal} size={22} />
              <View style={{ flex: 1 }}>
                <Txt size={13} weight="700">{planned.route.distanceKm.toFixed(1)} km · {planned.route.durationMin} {tr("min", "دقيقة")}</Txt>
                {rate ? (
                  <Txt size={12} color={palette.muted}>
                    {tr("Estimated fare for the whole route", "الأجرة التقديرية للمسار كله")}: {formatMoney(estimateFare(rate, planned.route.distanceKm), tr)} · {tr("an estimate; each passenger pays for their own part", "تقدير؛ يدفع كل راكب عن جزئه فقط")}
                  </Txt>
                ) : null}
              </View>
            </View>
          </>
        )}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  formRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  route: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: radius.medium, backgroundColor: palette.tealWash },
});

