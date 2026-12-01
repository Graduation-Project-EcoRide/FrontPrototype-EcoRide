import React from "react";
import { StyleSheet, View } from "react-native";
import { Card, Notice, PageScroll, Txt } from "../../components/primitives";
import { AppIcon } from "../../components/shared";
import { sampleAlerts } from "../../fixtures";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useNavigation } from "../../state/NavigationContext";

export function AlertsScreen() {
  const { tr, rtl } = useLocale();
  const { go } = useNavigation();
  return (
    <PageScroll>
      <Notice>{tr("Notifications below are examples; push delivery is not connected.", "الإشعارات أدناه أمثلة؛ خدمة الإشعارات غير متصلة.")}</Notice>
      {sampleAlerts.map((item) => (
        <Card key={item.title} onPress={() => go(item.target)}>
          <View style={[styles.alertRow, rtl && { flexDirection: "row-reverse" }]}>
            <View style={styles.alertIcon}><AppIcon name={item.icon} color={palette.green} /></View>
            <View style={{ flex: 1 }}>
              <Txt size={14} weight="700">{item.title}</Txt>
              <Txt size={12} color={palette.muted}>{item.desc}</Txt>
            </View>
            <AppIcon name={rtl ? "chevron-back" : "chevron-forward"} color={palette.muted} size={17} />
          </View>
        </Card>
      ))}
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  alertRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  alertIcon: {
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.greenSoft,
  },
});
