import React from "react";
import { View } from "react-native";
import { Button, Card, Chip, Notice, PageScroll, Txt } from "../../components/primitives";
import { Avatar, PersonRow } from "../../components/shared";
import { shared } from "../../components/sharedStyles";
import { sampleRideRequests } from "../../fixtures";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useNavigation } from "../../state/NavigationContext";

export function RequestsScreen() {
  const { tr, rtl } = useLocale();
  const { previewAction } = useNavigation();
  return (
    <PageScroll>
      <Notice>{tr("Requests shown are fictional. Accept/reject actions do not change a ride.", "الطلبات المعروضة خيالية. إجراءات القبول والرفض لا تغيّر الرحلة.")}</Notice>
      {sampleRideRequests.map((request) => (
        <Card key={request.name}>
          <PersonRow avatar={<Avatar initials={request.initials} tone="teal" />} trailing={<Chip label={tr("Pending", "قيد الانتظار")} tone="amber" />}>
            <Txt size={15} weight="700">{request.name}</Txt>
            <Txt size={12} color={palette.muted}>★ {request.rating} · {request.trips}</Txt>
          </PersonRow>
          <Txt size={13} weight="600">{request.route}</Txt>
          <View style={[shared.buttonRow, rtl && { flexDirection: "row-reverse" }]}>
            <Button title={tr("Preview accept", "معاينة القبول")} compact tone="teal" onPress={() => previewAction("Request acceptance previewed; no seat was reserved")} />
            <Button title={tr("Reject", "رفض")} compact secondary tone="teal" onPress={() => previewAction("Request rejection previewed; no status changed")} />
          </View>
        </Card>
      ))}
      <Notice>{tr("Chat is only available after a request is accepted; see the sample conversation in Messages.", "تتاح المحادثة بعد قبول الطلب فقط؛ راجع المحادثة التجريبية في الرسائل.")}</Notice>
    </PageScroll>
  );
}
