import React from "react";
import { View } from "react-native";
import {
  Button,
  Card,
  Chip,
  Notice,
  PageScroll,
  RouteLine,
  Txt,
} from "../../components/primitives";
import { Avatar, InfoRow, PersonRow } from "../../components/shared";
import { MapPreview } from "../../components/MapPreview";
import { shared } from "../../components/sharedStyles";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useSession } from "../../state/SessionContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";

export function MapScreen() {
  const { tr, rtl } = useLocale();
  const { go, previewAction } = useNavigation();
  const { isDriver } = useSession();
  const { selectedRide } = useAppState();
  return isDriver ? (
    <PageScroll>
      <View>
        <Txt size={23} weight="800" color={palette.teal}>{tr("Active ride", "الرحلة النشطة")}</Txt>
        <Txt size={13} color={palette.muted}>{tr("Driver navigation preview", "معاينة تنقل السائق")}</Txt>
      </View>
      <MapPreview>
        <Txt size={11} weight="700" color={palette.teal}>{tr("ETA · sample", "وقت الوصول · تجريبي")}</Txt>
        <Txt size={11} color={palette.muted}>12 min · GPS unavailable</Txt>
      </MapPreview>
      <Notice>{tr("Illustrative map only. GPS, OSRM, and OpenStreetMap are not connected; no live location is shared.", "خريطة توضيحية فقط. خدمات GPS وOSRM وOpenStreetMap غير متصلة؛ لا تتم مشاركة موقع مباشر.")}</Notice>
      <Card>
        <View style={[shared.rideTop, rtl && { flexDirection: "row-reverse" }]}>
          <PersonRow avatar={<Avatar initials="SJ" tone="teal" />}>
            <Txt size={16} weight="800">Sarah J.</Txt>
            <Txt size={12} color={palette.muted}>★ 4.9 · 6 km · sample</Txt>
          </PersonRow>
          <Chip label={tr("12 min", "12 دقيقة")} tone="teal" />
        </View>
        <RouteLine from="Pickup · Downtown Station" to="Drop-off · 124 Central Park West" />
        <View style={[shared.buttonRow, rtl && { flexDirection: "row-reverse" }]}>
          <Button title={tr("Message passenger", "مراسلة الراكب")} secondary tone="teal" compact onPress={() => go("chat")} />
          <Button title={tr("Preview finish", "معاينة الإنهاء")} tone="teal" compact onPress={() => previewAction("Finish-ride previewed; trip state not changed")} />
        </View>
        <Button title={tr("Preview no-show report", "معاينة بلاغ عدم الحضور")} secondary tone="teal" compact onPress={() => previewAction("No-show evidence flow is not connected")} />
      </Card>
    </PageScroll>
  ) : (
    <PageScroll>
      <View>
        <Txt size={24} weight="800" color={palette.teal}>{tr("Trip map", "خريطة الرحلة")}</Txt>
        <Txt size={14} color={palette.muted}>{tr("Live trip location", "موقع الرحلة المباشر")}</Txt>
      </View>
      <MapPreview>
        <Txt size={11} weight="700" color={palette.teal}>{tr("Last known position", "آخر موقع معروف")}</Txt>
        <Txt size={11} color={palette.muted}>{tr("Map service not connected", "خدمة الخرائط غير متصلة")}</Txt>
      </MapPreview>
      <Notice>{tr("Illustrative route only. GPS, OSRM, and OpenStreetMap are not connected; no live location is shown.", "مسار توضيحي فقط. GPS وOSRM وOpenStreetMap غير متصلة؛ لا يُعرض موقع مباشر.")}</Notice>
      <Card>
        <RouteLine from={selectedRide.from} to={selectedRide.to} />
        <InfoRow>
          <Txt size={13} color={palette.muted}>{tr("Tracking status", "حالة التتبع")}</Txt>
          <Chip label={tr("Unavailable", "غير متاح")} tone="amber" />
        </InfoRow>
      </Card>
    </PageScroll>
  );
}
