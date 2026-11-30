import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { palette, radius } from "../theme";
import { tr } from "../utils";
import { Txt } from "./primitives";
import { shared } from "./sharedStyles";

export function AppIcon({
  name,
  color = palette.teal,
  size = 20,
}: {
  name: React.ComponentProps<typeof Ionicons>["name"];
  color?: string;
  size?: number;
}) {
  return <Ionicons name={name} color={color} size={size} />;
}

export function BrandMark({ dark = false }: { dark?: boolean }) {
  return (
    <View style={styles.brandLockup}>
      <View style={[styles.brandLeaf, dark && { backgroundColor: palette.mint }]}>
        <AppIcon name="leaf" color={dark ? palette.teal : palette.white} size={18} />
      </View>
      <Txt size={30} weight="800" color={dark ? palette.white : palette.green}>
        EcoRide
      </Txt>
    </View>
  );
}

export function Avatar({
  initials,
  size = 42,
  tone = "green",
}: {
  initials: string;
  size?: number;
  tone?: "green" | "teal";
}) {
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
        tone === "teal" && { backgroundColor: palette.tealSoft },
      ]}
    >
      <Txt size={size * 0.3} weight="800" color={tone === "teal" ? palette.teal : palette.green}>
        {initials}
      </Txt>
    </View>
  );
}

export function DemoBadge({ rtl = false }: { rtl?: boolean }) {
  return (
    <View style={[styles.demoBadge, rtl && { flexDirection: "row-reverse" }]}>
      <View style={styles.demoDot} />
      <Txt size={11} weight="700" color="#426349" rtl={rtl}>
        {tr(rtl, "Demo preview · no backend connected", "نسخة تجريبية · لا يوجد اتصال بالخادم")}
      </Txt>
    </View>
  );
}

export function SettingRow({
  icon,
  title,
  detail,
  onPress,
  rtl = false,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  detail: string;
  onPress: () => void;
  rtl?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.settingRow, rtl && { flexDirection: "row-reverse" }]}>
      <View style={shared.settingIcon}><AppIcon name={icon} color={palette.teal} /></View>
      <View style={{ flex: 1 }}>
        <Txt size={14} weight="700" rtl={rtl}>{title}</Txt>
        <Txt size={12} color={palette.muted} rtl={rtl}>{detail}</Txt>
      </View>
      <AppIcon name={rtl ? "chevron-back" : "chevron-forward"} color={palette.muted} size={17} />
    </Pressable>
  );
}

/**
 * Avatar plus a flexible text column and an optional trailing element, in one row.
 * Owns the row layout and its Arabic flip; call sites keep their own <Txt> children.
 */
export function PersonRow({
  rtl,
  avatar,
  children,
  trailing,
}: {
  rtl: boolean;
  avatar: React.ReactNode;
  children: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  return (
    <View style={[styles.person, rtl && { flexDirection: "row-reverse" }]}>
      {avatar}
      <View style={{ flex: 1 }}>{children}</View>
      {trailing}
    </View>
  );
}
/** A label and a value (or control) on one row, spaced apart. Owns the row flip; children stay at the call site. */
export function InfoRow({ rtl, children }: { rtl: boolean; children: React.ReactNode }) {
  return <View style={[styles.infoRow, rtl && { flexDirection: "row-reverse" }]}>{children}</View>;
}
const styles = StyleSheet.create({
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  person: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    flex: 1,
  },
  brandLockup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  brandLeaf: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.green,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    backgroundColor: palette.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  demoBadge: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.65)",
  },
  demoDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#6A9F6E",
  },
  settingRow: {
    minHeight: 70,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
    borderRadius: radius.medium,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: "#E6ECE6",
  },
});
