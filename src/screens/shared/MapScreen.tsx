import { useEffect, useState } from "react";
import { View } from "react-native";
import { errorMessage } from "../../api/errors";
import { formatDateTime } from "../../api/format";
import { getDriverRide, type DriverRide } from "../../api/rides";
import { Button, Card, Chip, Notice, PageScroll, RouteLine, Txt } from "../../components/primitives";
import { RideMap } from "../../components/RideMap";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { rideStatusLabel, useUpcomingRides } from "../../driver/rides";
import { useSession } from "../../state/SessionContext";
import { ActiveRide } from "../driver/ActiveRide";
import { TripMap } from "../passenger/TripMap";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";

/** The driver's Map tab: the route of the next upcoming ride. (The live trip, with GPS, arrives with the trip phase.) */
function DriverMap() {
  const { tr, rtl } = useLocale();
  const { go } = useNavigation();
  const { setDriverRideId } = useAppState();
  const { rides, error } = useUpcomingRides();
  const nextId = rides?.[0]?.id ?? null;
  const [loaded, setLoaded] = useState<DriverRide | null>(null);

  useEffect(() => {
    if (nextId === null) return;
    let active = true;
    getDriverRide(nextId).then(
      (ride) => {
        if (active) setLoaded(ride);
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [nextId]);

  const ride = nextId !== null && loaded?.id === nextId ? loaded : null;
  return (
    <PageScroll>
      <View>
        <Txt size={23} weight="800" color={palette.teal}>{tr("Next ride", "الرحلة القادمة")}</Txt>
        <Txt size={13} color={palette.muted}>{tr("The route of your next ride", "مسار رحلتك القادمة")}</Txt>
      </View>
      {error && rides === null ? <Notice>{errorMessage(error, tr)}</Notice> : null}
      {rides?.length === 0 ? <Notice>{tr("You have no upcoming rides. Create one from Home.", "ليس لديك رحلات قادمة. أنشئ رحلة من الرئيسية.")}</Notice> : null}
      {ride ? (
        <>
          <RideMap start={ride.start} end={ride.end} stops={ride.stops} route={ride.route} height={300} />
          <Card>
            <View style={{ flexDirection: rtl ? "row-reverse" : "row", justifyContent: "space-between", alignItems: "center" }}>
              <Chip label={rideStatusLabel(ride.status, tr)} tone="teal" />
              <Txt size={13} weight="700" color={palette.teal}>{formatDateTime(ride.departureAt, rtl)}</Txt>
            </View>
            <RouteLine from={ride.start.address} to={ride.end.address} />
            <Button title={tr("Open ride", "فتح الرحلة")} secondary tone="teal" compact onPress={() => { setDriverRideId(ride.id); go("driverRide"); }} />
          </Card>
        </>
      ) : null}
    </PageScroll>
  );
}

/** The Map tab: the driver's active ride while one is in progress (else the next ride), the passenger's trip map. */
export function MapScreen() {
  const { isDriver } = useSession();
  return isDriver ? <DriverMapTab /> : <TripMap />;
}

function DriverMapTab() {
  const { rides } = useUpcomingRides();
  const running = rides?.find((ride) => ride.status === "in_progress");
  return running?.id !== undefined ? <ActiveRide rideId={running.id} /> : <DriverMap />;
}
