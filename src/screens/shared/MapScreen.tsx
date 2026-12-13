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

export function MapScreen() {
  const { tr } = useLocale();
  const { isDriver } = useSession();
  return isDriver ? (
    <DriverMap />
  ) : (
    <PageScroll>
      <View>
        <Txt size={24} weight="800" color="accent">{tr("Trip map", "خريطة الرحلة")}</Txt>
        <Txt size={14} color={palette.muted}>{tr("Your trip on the map", "رحلتك على الخريطة")}</Txt>
      </View>
      <Card>
        <Txt size={14} weight="700">{tr("No trip in progress", "لا توجد رحلة جارية")}</Txt>
        <Txt size={13} color={palette.muted}>{tr("When your driver starts the ride, its route and live position appear here.", "عندما يبدأ السائق الرحلة يظهر مسارها وموقعها المباشر هنا.")}</Txt>
      </Card>
    </PageScroll>
  );
}
