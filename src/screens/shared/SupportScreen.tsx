import React from "react";
import { View } from "react-native";
import { Button, Card, Field, Notice, PageScroll, Txt } from "../../components/primitives";
import { AppIcon, ChoiceChips, UploadBox } from "../../components/shared";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validateSupportText } from "../../validation";

export function SupportScreen() {
  const { tr } = useLocale();
  const { previewAction, showNotice } = useNavigation();
  const {
    supportCategory, setSupportCategory, supportDescription, setSupportDescription,
    setSupportEvidence, supportEvidence,
  } = useAppState();
  return (
    <PageScroll>
      <Notice>{tr("Support requests and attachments are not connected to a backend, so this preview will not create a ticket.", "طلبات الدعم والمرفقات غير متصلة بالخادم، لذلك لن تنشئ هذه المعاينة تذكرة.")}</Notice>
      <Card>
        <Txt size={17} weight="800" color={palette.teal}>{tr("What can we help with?", "بماذا يمكننا مساعدتك؟")}</Txt>
        <ChoiceChips
          variant="chip"
          options={[
            ["Ride", "رحلة"],
            ["Payment", "دفع"],
            ["Account", "حساب"],
            ["Safety", "السلامة"],
          ].map(([category, categoryAr]) => ({ value: category, label: tr(category, categoryAr) }))}
          value={supportCategory}
          onSelect={setSupportCategory}
        />
        <Field
          label={tr("Describe the issue", "صف المشكلة")}
          placeholder={tr("Tell us what happened…", "أخبرنا بما حدث…")}
          value={supportDescription}
          onChangeText={setSupportDescription}
          multiline
        />
        <UploadBox
          onPress={() => {
            setSupportEvidence(true);
            previewAction("Evidence control previewed; no attachment selected");
          }}
        >
          <AppIcon name="attach-outline" color={palette.teal} size={21} />
          <View style={{ flex: 1 }}>
            <Txt size={13} weight="700">{supportEvidence ? tr("Attachment control previewed", "تمت معاينة حقل المرفق") : tr("Add evidence (optional)", "إضافة إثبات (اختياري)")}</Txt>
            <Txt size={11} color={palette.muted}>{tr("File picker is not connected", "اختيار الملفات غير متصل")}</Txt>
          </View>
        </UploadBox>
        <Button
          title={tr("Preview support request", "معاينة طلب الدعم")}
          onPress={() => {
            if (!validateSupportText(supportDescription).ok) {
              showNotice(tr("Add a few details before previewing the request.", "أضف بعض التفاصيل قبل معاينة الطلب."));
              return;
            }
            previewAction("Support request previewed; no ticket was created");
          }}
        />
      </Card>
    </PageScroll>
  );
}
