import { StyleSheet } from "react-native";
import { palette } from "../theme";

/**
 * Layout styles used BOTH by shared components and by screens that are still in
 * App.tsx. (They move into the screens in Phase 2E when the screens are extracted.)
 */
export const shared = StyleSheet.create({
  rideTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: palette.tealSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.line,
    position: "relative",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 9,
  },
});
