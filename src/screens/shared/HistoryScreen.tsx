import React from "react";
import { View } from "react-native";
import { Card, Chip, Notice, PageScroll, SectionTitle, Txt } from "../../components/primitives";
import { InfoRow } from "../../components/shared";
import { shared } from "../../components/sharedStyles";
import { sampleHistory } from "../../fixtures";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";

export function HistoryScreen() {
  const { tr, rtl } = useLocale();
  return (
    <PageScroll>
      <Notice>{tr("History is populated with fictional examples until a booking API is available.", "يعرض السجل أمثلة خيالية إلى حين توفر واجهة الحجوزات.")}</Notice>
      <SectionTitle title={tr("Recent rides", "الرحلات الأخيرة")} />
      {sampleHistory.map((ride) => (
        <Card key={ride.driver + ride.date}>
          <View style={[shared.rideTop, rtl && { flexDirection: "row-reverse" }]}>
            <View style={{ flex: 1 }}>
              <Txt size={15} weight="700">{ride.driver}</Txt>
              <Txt size={12} color={palette.muted}>{ride.date}</Txt>
            </View>
            <Chip label={ride.status} tone={ride.status === "Completed" ? "green" : ride.status === "No-show" ? "amber" : "gray"} />
          </View>
          <Txt size={14} weight="600">{ride.route}</Txt>
          <InfoRow>
            <Txt size={12} color={palette.muted}>{tr("Fare shown", "الأجرة المعروضة")}</Txt>
            <Txt size={13} weight="700">{ride.amount}</Txt>
          </InfoRow>
        </Card>
      ))}
    </PageScroll>
  );
}
