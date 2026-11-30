import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocale } from "../i18n/LocaleContext";
import { palette, radius } from "../theme";
import { Card, Txt } from "./primitives";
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

export function DemoBadge() {
  const { rtl, tr } = useLocale();
  return (
    <View style={[styles.demoBadge, rtl && { flexDirection: "row-reverse" }]}>
      <View style={styles.demoDot} />
      <Txt size={11} weight="700" color="#426349" rtl={rtl}>
        {tr("Demo preview · no backend connected", "نسخة تجريبية · لا يوجد اتصال بالخادم")}
      </Txt>
    </View>
  );
}

export function SettingRow({
  icon,
  title,
  detail,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  title: string;
  detail: string;
  onPress: () => void;
}) {
  const { rtl } = useLocale();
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
  avatar,
  children,
  trailing,
}: {
  avatar: React.ReactNode;
  children: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  const { rtl } = useLocale();
  return (
    <View style={[styles.person, rtl && { flexDirection: "row-reverse" }]}>
      {avatar}
      <View style={{ flex: 1 }}>{children}</View>
      {trailing}
    </View>
  );
}
/** A label and a value (or control) on one row, spaced apart. Owns the row flip; children stay at the call site. */
export function InfoRow({ children }: { children: React.ReactNode }) {
  const { rtl } = useLocale();
  return <View style={[styles.infoRow, rtl && { flexDirection: "row-reverse" }]}>{children}</View>;
}
/**
 * A dashed, tappable box for adding a file or document. Owns the shell and its row flip;
 * the icon, the text column and any trailing icon are passed as children.
 */
export function UploadBox({
  onPress,
  children,
}: {
  onPress: () => void;
  children: React.ReactNode;
}) {
  const { rtl } = useLocale();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.uploadBox, rtl && { flexDirection: "row-reverse" }]}>
      {children}
    </Pressable>
  );
}
/**
 * A row (or wrapping group) of selectable pills. Owns the layout, the selected look and the
 * row flip. `variant="pill"` is the equal-width pill row; `"chip"` is the compact wrapping chip.
 * `radio` adds radio accessibility (role and selected state); the vehicle-type pills pass
 * `radio={false}` to keep today's behavior (DI-23).
 */
export function ChoiceChips<T extends string>({
  options,
  value,
  onSelect,
  variant = "pill",
  radio = true,
}: {
  options: { value: T; label: string }[];
  value: T;
  onSelect: (value: T) => void;
  variant?: "pill" | "chip";
  radio?: boolean;
}) {
  const { rtl } = useLocale();
  const pill = variant === "pill";
  return (
    <View style={[pill ? styles.choiceRow : styles.categoryWrap, rtl && { flexDirection: "row-reverse" }]}>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <Pressable
            key={option.value}
            {...(radio ? { accessibilityRole: "radio" as const, accessibilityState: { selected } } : {})}
            onPress={() => onSelect(option.value)}
            style={[
              pill ? styles.choice : styles.categoryChip,
              selected && (pill ? styles.choiceActive : styles.categoryChipActive),
            ]}
          >
            <Txt size={pill ? 13 : 12} weight="700" color={selected ? palette.white : palette.teal}>
              {option.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The coloured balance card shell (green, or teal for the driver). Contents are children. */
export function WalletCard({ tone = "green", children }: { tone?: "green" | "teal"; children: React.ReactNode }) {
  return <Card style={tone === "teal" ? [styles.walletCard, { backgroundColor: palette.teal }] : styles.walletCard}>{children}</Card>;
}

const styles = StyleSheet.create({
  walletCard: {
    backgroundColor: palette.green,
    borderColor: palette.green,
    padding: 20,
  },
  choiceRow: {
    flexDirection: "row",
    gap: 10,
  },
  choice: {
    flex: 1,
    minHeight: 46,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.teal,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.white,
  },
  choiceActive: {
    backgroundColor: palette.teal,
  },
  categoryWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryChip: {
    minHeight: 36,
    paddingHorizontal: 13,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "#9AB8A8",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.white,
  },
  categoryChipActive: {
    backgroundColor: palette.teal,
    borderColor: palette.teal,
  },
  uploadBox: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: radius.medium,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#AFC7B3",
    backgroundColor: "#F9FCF9",
  },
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
