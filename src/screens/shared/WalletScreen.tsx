import React from "react";
import { StyleSheet, View } from "react-native";
import {
  Button,
  Card,
  Field,
  Notice,
  PageScroll,
  SectionTitle,
  Txt,
} from "../../components/primitives";
import { AppIcon, UploadBox, WalletCard } from "../../components/shared";
import { sampleTransactions } from "../../fixtures";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validateTopUp } from "../../validation";

export function WalletScreen() {
  const { tr } = useLocale();
  const { previewAction, showNotice } = useNavigation();
  const { topUpAmount, setTopUpAmount, setEvidenceAdded, evidenceAdded } = useAppState();
  return (
    <PageScroll>
      <WalletCard>
        <Txt size={12} weight="600" color="#E7F5EA">{tr("WALLET BALANCE · SAMPLE", "رصيد المحفظة · تجريبي")}</Txt>
        <Txt size={34} weight="800" color={palette.white}>12.50 JOD</Txt>
        <Button title={tr("Request withdrawal", "طلب سحب")} secondary onPress={() => previewAction("Withdrawal preview; no funds were moved")} />
      </WalletCard>
      <Card>
        <SectionTitle title={tr("Request a CliQ top-up", "طلب شحن عبر كليك")} />
        <Field
          label={tr("Amount (JOD)", "المبلغ (دينار)")}
          placeholder="10.00"
          keyboardType="decimal-pad"
          value={topUpAmount}
          onChangeText={setTopUpAmount}
        />
        <UploadBox
          onPress={() => {
            setEvidenceAdded(true);
            previewAction("Evidence attachment control previewed; no file was uploaded");
          }}
        >
          <AppIcon name="cloud-upload-outline" color={palette.green} size={23} />
          <View style={{ flex: 1 }}>
            <Txt size={14} weight="700">{evidenceAdded ? tr("Evidence control previewed", "تمت معاينة إرفاق الإثبات") : tr("Add transfer evidence", "إضافة إثبات التحويل")}</Txt>
            <Txt size={12} color={palette.muted}>{tr("File upload is not connected", "رفع الملفات غير متصل")}</Txt>
          </View>
        </UploadBox>
        <Button
          title={tr("Preview top-up request", "معاينة طلب الشحن")}
          onPress={() => {
            const check = validateTopUp({ amount: topUpAmount, evidenceAdded });
            if (!check.ok) {
              showNotice(
                check.reason === "amount"
                  ? tr("Enter a valid amount.", "أدخل مبلغاً صحيحاً.")
                  : tr("Enter an amount and preview the evidence control first.", "أدخل المبلغ وعاين إرفاق الإثبات أولاً."),
              );
              return;
            }
            previewAction("CliQ top-up request preview; nothing was submitted");
          }}
        />
        <Notice>{tr("CliQ top-ups require manual review in the real project; this demo does not submit evidence.", "تتطلب عمليات شحن كليك مراجعة يدوية في المشروع الفعلي؛ هذه المعاينة لا ترسل إثباتاً.")}</Notice>
      </Card>
      <SectionTitle title={tr("Recent activity · sample", "النشاط الأخير · تجريبي")} />
      {sampleTransactions.map((transaction) => (
        <Card key={transaction.title} style={styles.transactionCard}>
          <View style={[styles.transactionIcon, { backgroundColor: transaction.amount.startsWith("+") ? palette.greenSoft : palette.surfaceSoft }]}>
            <AppIcon name={transaction.amount.startsWith("+") ? "add" : "car-outline"} color={palette.green} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt size={14} weight="700">{transaction.title}</Txt>
            <Txt size={12} color={palette.muted}>{transaction.date}</Txt>
          </View>
          <Txt size={13} weight="700" color={transaction.amount.startsWith("+") ? palette.green : palette.text}>{transaction.amount}</Txt>
        </Card>
      ))}
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
