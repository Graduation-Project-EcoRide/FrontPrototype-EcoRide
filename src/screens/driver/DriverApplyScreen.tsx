import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Button, Card, Field, Notice, PageScroll, Txt } from "../../components/primitives";
import { AppIcon, ChoiceChips, UploadBox } from "../../components/shared";
import { REQUIRED_DOCUMENT_COUNT } from "../../constants";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validateDriverApplication } from "../../validation";

export function DriverApplyScreen() {
  const { tr, rtl } = useLocale();
  const { previewAction, showNotice } = useNavigation();
  const {
    vehicleMake, setVehicleMake, vehicleYear, setVehicleYear, vehicleType, setVehicleType,
    setDocumentsPreviewed, documentsPreviewed, termsAccepted, setTermsAccepted,
  } = useAppState();
  return (
    <PageScroll>
      <Notice>{tr("Driver approval is handled by an administrator. This preview does not upload documents or submit an application.", "تتم الموافقة على السائق من قبل المسؤول. لا ترفع هذه المعاينة وثائق ولا ترسل طلباً.")}</Notice>
      <Card>
        <Txt size={18} weight="800" color={palette.teal}>{tr("Vehicle details", "بيانات المركبة")}</Txt>
        <Field label={tr("Vehicle make and model", "الشركة والطراز")} placeholder={tr("e.g. Hyundai Ioniq", "مثال: هيونداي أيونيك")} value={vehicleMake} onChangeText={setVehicleMake} />
        <Field label={tr("Vehicle year", "سنة الصنع")} placeholder="2024" value={vehicleYear} onChangeText={setVehicleYear} keyboardType="number-pad" />
        <ChoiceChips
          options={(["Electric", "Hybrid"] as const).map((type) => ({
            value: type,
            label: tr(type, type === "Electric" ? "كهربائية" : "هجينة"),
          }))}
          value={vehicleType}
          onSelect={setVehicleType}
        />
      </Card>
      <Card>
        <Txt size={18} weight="800" color={palette.teal}>{tr("Required documents", "الوثائق المطلوبة")}</Txt>
        {["Driving licence", "Vehicle licence"].map((document) => (
          <UploadBox
            key={document}
            onPress={() => {
              // each document counts once, however often it is tapped
              setDocumentsPreviewed((previewed) => (previewed.includes(document) ? previewed : [...previewed, document]));
              previewAction(`${document} picker shown; no image uploaded`);
            }}
          >
            <AppIcon name="document-text-outline" color={palette.teal} size={22} />
            <View style={{ flex: 1 }}>
              <Txt size={14} weight="700">{tr(document, document === "Driving licence" ? "رخصة القيادة" : "رخصة المركبة")}</Txt>
              <Txt size={12} color={palette.muted}>{tr("Tap to preview selection", "اضغط لمعاينة الاختيار")}</Txt>
            </View>
            <AppIcon name="add-circle-outline" color={palette.teal} size={20} />
          </UploadBox>
        ))}
        <Txt size={12} color={palette.muted}>{tr(`${documentsPreviewed.length}/${REQUIRED_DOCUMENT_COUNT} document controls previewed`, `تمت معاينة ${documentsPreviewed.length}/${REQUIRED_DOCUMENT_COUNT} من الوثائق`)}</Txt>
      </Card>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: termsAccepted }}
        onPress={() => setTermsAccepted((accepted) => !accepted)}
        style={[styles.termsRow, rtl && { flexDirection: "row-reverse" }]}
      >
        <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
          {termsAccepted ? <AppIcon name="checkmark" color={palette.white} size={14} /> : null}
        </View>
        <Txt size={13} color={palette.muted} style={{ flex: 1 }}>
          {tr("I agree to the driver and background-check terms.", "أوافق على شروط السائق والتحقق من الخلفية.")}
        </Txt>
      </Pressable>
      <Button
        tone="teal"
        title={tr("Preview application", "معاينة الطلب")}
        onPress={() => {
          if (!validateDriverApplication({ termsAccepted, documentCount: documentsPreviewed.length }).ok) {
            showNotice(tr("Preview both document controls and accept the terms first.", "عاين حقلي الوثائق ووافق على الشروط أولاً."));
            return;
          }
          previewAction("Driver application previewed; it was not submitted");
        }}
      />
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  termsRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#94A69A",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.white,
  },
  checkboxChecked: {
    backgroundColor: palette.teal,
    borderColor: palette.teal,
  },
});
