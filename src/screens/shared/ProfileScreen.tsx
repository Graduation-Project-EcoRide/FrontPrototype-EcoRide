import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Button, Card, Field, PageScroll, Txt } from "../../components/primitives";
import { Avatar } from "../../components/shared";
import { palette } from "../../theme";
import { useLocale } from "../../i18n/LocaleContext";
import { useSession } from "../../state/SessionContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { getInitials } from "../../utils";

export function ProfileScreen() {
  const { rtl, tr } = useLocale();
  const { previewAction } = useNavigation();
  const { userName, setUserName, phone, setPhone } = useSession();
  const { email, setEmail } = useAppState();
  return (
    <PageScroll>
      <Card>
        <View style={[styles.profilePhotoRow, rtl && { flexDirection: "row-reverse" }]}>
          <Avatar initials={getInitials(userName, 2)} size={66} />
          <View style={{ flex: 1 }}>
            <Txt size={16} weight="700">{tr("Profile photo", "الصورة الشخصية")}</Txt>
            <Txt size={12} color={palette.muted}>{tr("Photo upload is not connected.", "رفع الصور غير متصل.")}</Txt>
          </View>
          <Pressable accessibilityRole="button" onPress={() => previewAction("Photo picker previewed; no file was selected")}>
            <Txt size={13} weight="700" color={palette.green}>{tr("Change", "تغيير")}</Txt>
          </Pressable>
        </View>
        <Field label={tr("Full name", "الاسم الكامل")} value={userName} onChangeText={setUserName} />
        <Field label={tr("Phone number", "رقم الهاتف")} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Field label={tr("Email (optional)", "البريد الإلكتروني (اختياري)")} placeholder="name@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Button title={tr("Preview profile update", "معاينة تحديث الملف")} onPress={() => previewAction("Profile update previewed; no account was changed")} />
      </Card>
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  profilePhotoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
});
