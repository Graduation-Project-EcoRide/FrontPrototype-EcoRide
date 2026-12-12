import { Platform, Pressable, StyleSheet, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { formatDateTime } from "../api/format";
import { useLocale } from "../i18n/LocaleContext";
import { palette, radius } from "../theme";
import { Txt } from "./primitives";

/**
 * A date and time chosen with the system picker (a CliQ transfer time, a ride's departure). Android shows the date
 * dialog, then the time dialog; iOS shows the compact inline picker. `maximumDate` / `minimumDate` limit the choice.
 */
export function DateTimeField({
  label,
  value,
  onChange,
  placeholder,
  maximumDate,
  minimumDate,
}: {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  placeholder: string;
  maximumDate?: Date;
  minimumDate?: Date;
}) {
  const { rtl } = useLocale();
  const limits = { ...(maximumDate ? { maximumDate } : {}), ...(minimumDate ? { minimumDate } : {}) };

  const openAndroid = () => {
    const start = value ?? maximumDate ?? new Date();
    DateTimePickerAndroid.open({
      value: start,
      mode: "date",
      ...limits,
      onValueChange: (_event, day) => {
        DateTimePickerAndroid.open({
          value: day,
          mode: "time",
          is24Hour: true,
          onValueChange: (_timeEvent, time) => onChange(time),
        });
      },
    });
  };

  return (
    <View style={styles.wrap}>
      <Txt size={13} weight="600" color={palette.muted}>
        {label}
      </Txt>
      {Platform.OS === "ios" ? (
        <DateTimePicker
          value={value ?? maximumDate ?? new Date()}
          mode="datetime"
          display="compact"
          {...limits}
          onValueChange={(_event, date) => onChange(date)}
          accessibilityLabel={label}
        />
      ) : (
        <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={openAndroid} style={styles.field}>
          <Txt size={15} color={value ? palette.text : palette.placeholder}>
            {value ? formatDateTime(value.toISOString(), rtl) : placeholder}
          </Txt>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 7,
  },
  // the same look as the text fields (primitives.tsx: input)
  field: {
    minHeight: 54,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.white,
    paddingHorizontal: 17,
    justifyContent: "center",
  },
});
