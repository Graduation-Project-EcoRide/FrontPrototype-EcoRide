import { View } from "react-native";
import { listMyBookings, type Booking } from "../../api/bookings";
import { errorMessage } from "../../api/errors";
import { formatDateTime } from "../../api/format";
import { listUpcomingRides } from "../../api/rides";
import { listRideBookings } from "../../api/requests";
import { PersonLine } from "../../bookings";
import { Card, Notice, PageScroll, Txt } from "../../components/primitives";
import { useLocale } from "../../i18n/LocaleContext";
import { useServerData } from "../../realtime/useSocket";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { useSession } from "../../state/SessionContext";
import { palette } from "../../theme";

/** The conversations of a driver: the accepted bookings of the upcoming and in-progress rides. */
async function driverConversations(): Promise<Booking[]> {
  const rides = await listUpcomingRides();
  const lists = await Promise.all(rides.map((ride) => (ride.id === undefined ? Promise.resolve([]) : listRideBookings(ride.id, "accepted"))));
  return lists.flat();
}

/** The conversations of a passenger: the active bookings whose chat is open (accepted). */
async function passengerConversations(): Promise<Booking[]> {
  return (await listMyBookings("active")).filter((booking) => booking.chatOpen);
}

/**
 * Messages (FR23): one conversation per accepted booking. The backend has no list of conversations, so the list is built from the
 * bookings: the driver's accepted ones on the upcoming rides, the passenger's active ones with the chat open.
 */
export function ChatScreen() {
  const { tr, rtl } = useLocale();
  const { isDriver } = useSession();
  const { go } = useNavigation();
  const { setChatBookingId } = useAppState();
  const { data, error } = useServerData(isDriver ? driverConversations : passengerConversations, {
    events: ["booking:updated", "ride:updated"],
    notifications: /^(BOOKING_|CHAT_MESSAGE|RIDE_)/,
  });

  return (
    <PageScroll>
      {error && data === null ? <Notice>{errorMessage(error, tr)}</Notice> : null}
      {data?.length === 0 ? (
        <Txt size={14} color={palette.muted}>
          {isDriver ? tr("No conversations yet. One starts when you accept a request.", "لا توجد محادثات بعد. تبدأ المحادثة عند قبولك لطلب.") : tr("No conversations yet. One opens when a driver accepts your request.", "لا توجد محادثات بعد. تُفتح المحادثة عندما يقبل سائق طلبك.")}
        </Txt>
      ) : null}
      {(data ?? []).map((booking) => (
        <Card key={booking.id} onPress={() => { setChatBookingId(booking.id); go("conversation"); }}>
          <PersonLine person={isDriver ? booking.passenger : booking.ride.driver} />
          <View style={{ gap: 2 }}>
            <Txt size={13} color={palette.muted} style={{ textAlign: rtl ? "right" : "left" }}>{booking.pickup.address} → {booking.dropoff.address}</Txt>
            {booking.ride.departureAt ? <Txt size={12} color={palette.muted}>{formatDateTime(booking.ride.departureAt, rtl)}</Txt> : null}
          </View>
        </Card>
      ))}
    </PageScroll>
  );
}
