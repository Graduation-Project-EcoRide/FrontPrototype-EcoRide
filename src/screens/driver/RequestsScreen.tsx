import { useState } from "react";
import { View } from "react-native";
import type { Booking } from "../../api/bookings";
import { ApiError } from "../../api/client";
import { errorMessage } from "../../api/errors";
import { formatDateTime } from "../../api/format";
import { listUpcomingRides, type RideSummary } from "../../api/rides";
import { acceptBooking, listRideRequests, rejectBooking, type RejectReason } from "../../api/requests";
import { fareRangeText, Line, PersonLine, useTimeLeft } from "../../bookings";
import { Button, Card, Chip, Notice, PageScroll, RouteLine, SectionTitle, Txt } from "../../components/primitives";
import { ChoiceChips } from "../../components/shared";
import { shared } from "../../components/sharedStyles";
import { useLocale } from "../../i18n/LocaleContext";
import { useServerData } from "../../realtime/useSocket";
import { palette } from "../../theme";

type RideRequests = { ride: RideSummary; requests: Booking[] };

/** Every upcoming ride of the driver with its pending requests, rides in departure order and requests oldest first (UC-14). */
async function loadRequests(): Promise<RideRequests[]> {
  const rides = await listUpcomingRides();
  const all = await Promise.all(rides.map(async (ride) => ({ ride, requests: ride.id === undefined ? [] : await listRideRequests(ride.id) })));
  return all.filter((entry) => entry.requests.length > 0);
}

function Request({ request, onAnswered, onFailed }: { request: Booking; onAnswered: () => void; onFailed: (error: unknown) => void }) {
  const { tr, rtl } = useLocale();
  const left = useTimeLeft(request.expiresAt);
  const [rejecting, setRejecting] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
      onAnswered();
    } catch (error) {
      onFailed(error);
    }
    setBusy(false);
  };

  const reasons = ([
    ["PICKUP_TOO_FAR", "Pick-up too far", "الانطلاق بعيد"],
    ["ROUTE_MISMATCH", "Route does not match", "المسار لا يطابق"],
    ["SCHEDULE_CHANGE", "Schedule change", "تغيّر الجدول"],
    ["OTHER", "Other", "سبب آخر"],
  ] as const).map(([value, en, ar]) => ({ value: value as RejectReason | "", label: tr(en, ar) }));

  return (
    <Card>
      <PersonLine person={request.passenger} trailing={<Chip label={left ? tr(`${left} left`, `متبقي ${left}`) : tr("Pending", "قيد الانتظار")} tone="amber" />} />
      <RouteLine from={request.pickup.address} to={request.dropoff.address} />
      <Line label={tr("Fare for this passenger", "أجرة هذا الراكب")} value={fareRangeText(request.fareRange, tr)} />
      {rejecting ? (
        <>
          <Txt size={13} weight="700">{tr("Why are you declining?", "ما سبب الرفض؟")}</Txt>
          <ChoiceChips options={reasons} value="" onSelect={(reason) => reason && void run(() => rejectBooking(request.id, reason))} variant="chip" />
          <Button title={tr("Back", "رجوع")} compact secondary onPress={() => setRejecting(false)} disabled={busy} />
        </>
      ) : (
        <View style={[shared.buttonRow, rtl && { flexDirection: "row-reverse" }]}>
          <Button title={tr("Accept", "قبول")} compact onPress={() => void run(() => acceptBooking(request.id))} disabled={busy} />
          <Button title={tr("Reject", "رفض")} compact secondary onPress={() => setRejecting(true)} disabled={busy} />
        </View>
      )}
    </Card>
  );
}

/** The pending requests, with their live reload (Passenger requests and the Requests section of the driver's Messages). */
export function usePendingRequests() {
  return useServerData(loadRequests, { events: ["booking:updated", "ride:updated"], notifications: /^BOOKING_/ });
}

/** The requests grouped by ride, each with Accept and Reject. `requests` is `usePendingRequests()` of the screen that shows it. */
export function RequestsList({ requests: { data, error, reload } }: { requests: ReturnType<typeof usePendingRequests> }) {
  const { tr, rtl } = useLocale();
  const [message, setMessage] = useState("");

  const failed = (failure: unknown) => {
    setMessage(errorMessage(failure, tr));
    // a request that expired, was answered or whose ride filled up is gone from the list now
    if (failure instanceof ApiError && ["RIDE_FULL", "REQUEST_EXPIRED", "NOT_PENDING", "NOT_FOUND"].includes(failure.code)) void reload();
  };

  return (
    <>
      {message ? <Notice>{message}</Notice> : null}
      {error && data === null ? <Notice>{errorMessage(error, tr)}</Notice> : null}
      {data?.length === 0 ? <Txt size={14} color={palette.muted}>{tr("No requests are waiting for you.", "لا توجد طلبات بانتظارك.")}</Txt> : null}
      {(data ?? []).map(({ ride, requests }) => (
        <View key={ride.id} style={{ gap: 12 }}>
          <SectionTitle title={`${ride.startAddress ?? ""} → ${ride.endAddress ?? ""}`} />
          <Txt size={12} color={palette.muted}>{ride.departureAt ? formatDateTime(ride.departureAt, rtl) : ""}</Txt>
          {requests.map((request) => (
            <Request key={request.id} request={request} onAnswered={() => { setMessage(""); void reload(); }} onFailed={failed} />
          ))}
        </View>
      ))}
    </>
  );
}

/** Passenger requests (FR15, UC-14): accept, or reject with a reason. A request that expired or a ride that filled up refreshes the list. */
export function RequestsScreen() {
  const requests = usePendingRequests();
  return (
    <PageScroll onRefresh={() => void requests.reload()}>
      <RequestsList requests={requests} />
    </PageScroll>
  );
}
