import React from "react";
import { StyleSheet, View } from "react-native";
import { Button, Card, Field, PageScroll, SectionTitle, Txt } from "../../components/primitives";
import { RideCard } from "../../components/RideCard";
import { AppIcon } from "../../components/shared";
import { sampleRides } from "../../fixtures";
import { palette } from "../../theme";
import type { Ride } from "../../types";
import { useLocale } from "../../i18n/LocaleContext";
import { useAppState } from "../../state/AppStateContext";
import { useNavigation } from "../../state/NavigationContext";
import { validateSearch } from "../../validation";

export function RidesScreen() {
  const { tr } = useLocale();
  const { go, showNotice } = useNavigation();
  const {
    pickup, setPickup, dropoff, setDropoff, searchDone, setSearchDone, setSelectedRide,
  } = useAppState();

  const doSearch = () => {
    if (!validateSearch({ pickup, dropoff }).ok) {
      showNotice(tr("Add both pickup and drop-off locations first.", "أضف موقع الانطلاق والوجهة أولاً."));
      return;
    }
    setSearchDone(true);
    showNotice(tr("Showing sample rides for this preview.", "تُعرض رحلات تجريبية في هذه المعاينة."));
  };

  const openRide = (ride: Ride) => {
    setSelectedRide(ride);
    go("rideDetail");
  };

  return (
    <PageScroll>
      <View>
        <Txt size={24} weight="800" color={palette.teal}>
          {tr("Find a ride", "ابحث عن رحلة")}
        </Txt>
        <Txt size={14} color={palette.muted}>
          {tr("Share a scheduled trip and save together.", "شارك رحلة مجدولة ووفروا معاً.")}
        </Txt>
      </View>
      <Card>
        <Field
          label={tr("Pick-up location", "موقع الانطلاق")}
          placeholder={tr("Where from?", "من أين؟")}
          value={pickup}
          onChangeText={setPickup}
        />
        <Field
          label={tr("Drop-off location", "الوجهة")}
          placeholder={tr("Where to?", "إلى أين؟")}
          value={dropoff}
          onChangeText={setDropoff}
        />
        <Button
          title={tr("Search rides", "ابحث عن رحلات")}
          onPress={doSearch}
          icon={<AppIcon name="search-outline" color={palette.white} size={18} />}
        />
        <Txt size={12} color={palette.muted}>
          {tr("The app shows sample results here until a ride-search API is provided.", "تظهر نتائج تجريبية هنا إلى حين توفير واجهة البحث عن الرحلات.")}
        </Txt>
      </Card>
      {searchDone ? (
        <>
          <SectionTitle title={tr("Matching rides", "الرحلات المطابقة")} />
          {sampleRides.map((ride) => (
            <RideCard key={ride.id} ride={ride} onOpen={() => openRide(ride)} />
          ))}
        </>
      ) : (
        <Card style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <AppIcon name="navigate-outline" color={palette.green} size={25} />
          </View>
          <Txt size={17} weight="700">
            {tr("Your next shared trip starts here", "تبدأ رحلتك المشتركة التالية هنا")}
          </Txt>
          <Txt size={13} color={palette.muted}>
            {tr("Add both locations to preview matching scheduled rides.", "أضف الموقعين لمعاينة الرحلات المجدولة المطابقة.")}
          </Txt>
        </Card>
      )}
    </PageScroll>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    alignItems: "center",
    paddingVertical: 28,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: palette.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
});
