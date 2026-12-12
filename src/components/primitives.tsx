import React from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useLocale } from "../i18n/LocaleContext";
import { palette, radius } from "../theme";

export function Txt({
  children,
  size = 15,
  color = palette.text,
  weight = "400",
  style,
  numberOfLines,
}: {
  children: React.ReactNode;
  size?: number;
  color?: string;
  weight?: "400" | "500" | "600" | "700" | "800";
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  const { rtl } = useLocale();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        {
          color,
          fontSize: size,
          fontWeight: weight,
          lineHeight: Math.round(size * 1.42),
          textAlign: rtl ? "right" : "left",
          // Arabic mode: text is right-aligned, and its direction follows its first strong
          // character. Arabic reads right to left; Latin or number data ("12.50 JOD", "Alex M.",
          // "★ 4.9 · 6 km") keeps its order instead of having its "·", "." or "+" jump sides.
          writingDirection: rtl ? "auto" : "ltr",
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  loading = false,
  icon,
  compact = false,
  tone = "green",
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  compact?: boolean;
  tone?: "green" | "teal";
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === "teal" && styles.buttonTeal,
        secondary && styles.buttonSecondary,
        secondary && tone === "teal" && styles.buttonSecondaryTeal,
        compact && styles.buttonCompact,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? (tone === "teal" ? palette.teal : palette.green) : palette.white} />
      ) : (
        <>
          {icon}
          <Txt
            size={compact ? 13 : 15}
            weight="700"
            color={secondary ? (tone === "teal" ? palette.teal : palette.green) : palette.white}
          >
            {title}
          </Txt>
        </>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  multiline = false,
  style,
  ...props
}: TextInputProps & { label: string }) {
  const { rtl } = useLocale();
  return (
    <View style={styles.fieldWrap}>
      <Txt size={13} weight="600" color={palette.muted}>
        {label}
      </Txt>
      <TextInput
        placeholderTextColor={palette.placeholder}
        accessibilityLabel={label}
        textAlign={rtl ? "right" : "left"}
        {...props}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.multiline,
          // "auto": the typed text follows its first strong character, so a phone number such as
          // "+962 79 123 4567" keeps its order while Arabic text still reads right to left.
          rtl && { writingDirection: "auto" },
          style,
        ]}
      />
    </View>
  );
}

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const content = <View style={[styles.card, style]}>{children}</View>;
  if (!onPress) return content;
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {content}
    </Pressable>
  );
}

export function Chip({
  label,
  tone = "green",
}: {
  label: string;
  tone?: "green" | "teal" | "amber" | "gray";
}) {
  const toneStyle = {
    green: { backgroundColor: palette.greenSoft, color: palette.green },
    teal: { backgroundColor: palette.tealSoft, color: palette.teal },
    amber: { backgroundColor: palette.warningSoft, color: palette.warning },
    gray: { backgroundColor: palette.surfaceSoft, color: palette.muted },
  }[tone];
  return (
    <View style={[styles.chip, { backgroundColor: toneStyle.backgroundColor }]}>
      <Txt size={11} weight="700" color={toneStyle.color}>
        {label}
      </Txt>
    </View>
  );
}

export function SectionTitle({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  const { rtl } = useLocale();
  return (
    <View style={[styles.section, rtl && { flexDirection: "row-reverse" }]}>
      <Txt size={19} weight="700" style={{ flex: 1 }}>
        {title}
      </Txt>
      {action && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={8}>
          <Txt size={13} weight="700" color={palette.teal}>
            {action}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export function RouteLine({
  from,
  to,
}: {
  from: string;
  to: string;
}) {
  const { rtl } = useLocale();
  return (
    <View style={[styles.route, rtl && { flexDirection: "row-reverse" }]}>
      <View style={styles.routeDots}>
        <View style={styles.routeDotStart} />
        <View style={styles.routeDash} />
        <View style={styles.routeDotEnd} />
      </View>
      <View style={{ flex: 1, gap: 12 }}>
        <Txt size={13} color={palette.muted} numberOfLines={1}>
          {from}
        </Txt>
        <Txt size={14} weight="600" numberOfLines={2}>
          {to}
        </Txt>
      </View>
    </View>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.notice}>
      <Txt size={12} color={palette.greenDeep} weight="500">
        {children}
      </Txt>
    </View>
  );
}

/** A scrolling page. With `onRefresh`, pulling down reloads it (the spinner shows while `refreshing`). */
export function PageScroll({
  children,
  onRefresh,
  refreshing = false,
}: {
  children: React.ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
}) {
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.pageScroll}
      {...(onRefresh ? { refreshControl: <RefreshControl refreshing={refreshing} onRefresh={onRefresh} /> } : {})}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    backgroundColor: palette.green,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  buttonSecondary: {
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: palette.green,
  },
  buttonTeal: {
    backgroundColor: palette.teal,
  },
  buttonSecondaryTeal: {
    borderColor: palette.teal,
  },
  buttonCompact: {
    minHeight: 42,
    paddingHorizontal: 15,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  fieldWrap: {
    gap: 7,
  },
  input: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: radius.pill,
    paddingHorizontal: 17,
    backgroundColor: palette.white,
    color: palette.text,
    fontSize: 15,
  },
  multiline: {
    minHeight: 110,
    paddingTop: 14,
    borderRadius: radius.medium,
    textAlignVertical: "top",
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: palette.lineCard,
    padding: 18,
    gap: 14,
    shadowColor: palette.shadowGreen,
    shadowOpacity: 0.035,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    alignSelf: "flex-start",
  },
  section: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  route: {
    flexDirection: "row",
    gap: 13,
    alignItems: "stretch",
  },
  routeDots: {
    width: 12,
    alignItems: "center",
    paddingTop: 4,
  },
  routeDotStart: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.green,
  },
  routeDash: {
    width: 1,
    height: 20,
    borderStyle: "dashed",
    borderLeftWidth: 1,
    borderColor: palette.borderGreen,
  },
  routeDotEnd: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: palette.teal,
    backgroundColor: palette.white,
  },
  notice: {
    borderRadius: radius.medium,
    backgroundColor: palette.greenWash,
    borderWidth: 1,
    borderColor: palette.greenWashLine,
    padding: 13,
  },
  pageScroll: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 26,
    gap: 16,
  },
});
