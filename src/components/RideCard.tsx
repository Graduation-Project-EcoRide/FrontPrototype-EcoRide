import React from "react";
import { StyleSheet, View } from "react-native";
import { palette } from "../theme";
import type { Ride } from "../types";
import { tr } from "../utils";
import { Button, Card, Chip, RouteLine, Txt } from "./primitives";
import { Avatar } from "./shared";
import { shared } from "./sharedStyles";

export function RideCard({
  ride,
  rtl,
  onOpen,
}: {
  ride: Ride;
  rtl: boolean;
  onOpen: () => void;
}) {
  return (
    <Card>
      <View style={[shared.rideTop, rtl && { flexDirection: "row-reverse" }]}>
        <View style={[shared.person, rtl && { flexDirection: "row-reverse" }]}>
          <Avatar initials={ride.initials} />
          <View style={{ flex: 1 }}>
            <Txt size={15} weight="700" rtl={rtl}>
              {ride.driver}
            </Txt>
            <Txt size={12} color={palette.muted} rtl={rtl}>
              ★ {ride.rating} · {ride.trips} {tr(rtl, "rides", "رحلة")}
            </Txt>
          </View>
        </View>
        <Chip label={ride.co2} />
      </View>
      <Txt size={12} weight="600" color={palette.muted} rtl={rtl}>
        {ride.time}
      </Txt>
      <RouteLine from={ride.from} to={ride.to} rtl={rtl} />
      <View style={[styles.rideBottom, rtl && { flexDirection: "row-reverse" }]}>
        <View>
          <Txt size={23} weight="800" color={palette.green}>
            {ride.price} JOD
          </Txt>
          <Txt size={11} color={palette.muted} rtl={rtl}>
            {tr(rtl, `Seats ${ride.seats}`, `المقاعد ${ride.seats}`)}
          </Txt>
        </View>
        <Button
          title={tr(rtl, "View ride", "عرض الرحلة")}
          compact
          onPress={onOpen}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  rideBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 5,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.line,
  },
});
