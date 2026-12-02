import React from "react";
import { StyleSheet, View } from "react-native";
import { palette, radius } from "../theme";
import { AppIcon } from "./shared";

/**
 * The illustrative map canvas (streets, blocks, route and two pins). The small card at the
 * bottom is filled by the caller's children. No real map or location is involved.
 */
export function MapPreview({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.mapCanvas}>
      <View style={[styles.mapStreet, styles.mapStreetOne]} />
      <View style={[styles.mapStreet, styles.mapStreetTwo]} />
      <View style={[styles.mapStreet, styles.mapStreetThree]} />
      <View style={[styles.mapBlock, styles.mapBlockOne]} />
      <View style={[styles.mapBlock, styles.mapBlockTwo]} />
      <View style={[styles.mapBlock, styles.mapBlockThree]} />
      <View style={styles.mapRouteLine} />
      <View style={styles.mapPinStart}><AppIcon name="radio-button-on" color={palette.white} size={12} /></View>
      <View style={styles.mapPinEnd}><AppIcon name="location" color={palette.white} size={16} /></View>
      <View style={styles.mapLocationCard}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  mapCanvas: {
    height: 280,
    borderRadius: radius.card,
    backgroundColor: palette.mapLand,
    overflow: "hidden",
    position: "relative",
  },
  mapStreet: {
    position: "absolute",
    backgroundColor: palette.white,
    opacity: 0.82,
  },
  mapStreetOne: {
    width: "120%",
    height: 15,
    top: 66,
    left: -18,
    transform: [{ rotate: "-17deg" }],
  },
  mapStreetTwo: {
    width: "120%",
    height: 12,
    top: 170,
    left: -14,
    transform: [{ rotate: "12deg" }],
  },
  mapStreetThree: {
    width: 14,
    height: "130%",
    left: "58%",
    top: -32,
    transform: [{ rotate: "27deg" }],
  },
  mapBlock: {
    position: "absolute",
    width: 58,
    height: 40,
    borderRadius: 8,
    backgroundColor: palette.mapPark,
  },
  mapBlockOne: { top: 28, left: 26 },
  mapBlockTwo: { top: 118, right: 24, width: 82, height: 54 },
  mapBlockThree: { bottom: 22, left: 72, width: 70, height: 50 },
  mapRouteLine: {
    position: "absolute",
    width: 145,
    height: 5,
    backgroundColor: palette.green,
    borderRadius: 3,
    left: "30%",
    top: "52%",
    transform: [{ rotate: "-36deg" }],
  },
  mapPinStart: {
    position: "absolute",
    left: "26%",
    top: "58%",
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: palette.green,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: palette.white,
  },
  mapPinEnd: {
    position: "absolute",
    right: "27%",
    top: "31%",
    width: 31,
    height: 31,
    borderRadius: 16,
    backgroundColor: palette.teal,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: palette.white,
  },
  mapLocationCard: {
    position: "absolute",
    top: 12,
    left: 12,
    padding: 10,
    borderRadius: 12,
    backgroundColor: palette.white,
    gap: 1,
  },
});
