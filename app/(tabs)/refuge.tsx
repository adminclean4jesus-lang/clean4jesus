import { MaterialCommunityIcons } from "@/components/MaterialCommunityIcon";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import { InfoCard } from "@/components/InfoCard";
import { Screen } from "@/components/Screen";
import { useAppAppearance } from "@/features/appearance/AppearanceProvider";
import { getRefugeDashboardText } from "@/features/i18n/refugeDashboardText";
import { useI18n } from "@/features/i18n/I18nProvider";
import { getHabits, emptyHabitState } from "@/features/habits/habitService";
import type { HabitState } from "@/features/habits/habitService";
import { fonts } from "@/theme";

export default function RefugeScreen() {
  const router = useRouter();
  const { colors } = useAppAppearance();
  const { language } = useI18n();
  const copy = getRefugeDashboardText(language);
  const [habits, setHabits] = useState<HabitState>(emptyHabitState);

  useFocusEffect(useCallback(() => {
    let active = true;
    void getHabits().then((next) => {
      if (active) setHabits(next);
    }).catch(() => {
      if (active) setHabits(emptyHabitState);
    });
    return () => { active = false; };
  }, []));

  return (
    <Screen>
      <AppHeader eyebrow={copy.refuge} icon="shield-check-outline" subtitle={copy.subtitle} title={copy.refuge} />

      <InfoCard style={styles.streakCard} tone="light" testID="refuge-streak-card">
        <View style={styles.streakTop}>
          <View style={[styles.fireBadge, { backgroundColor: colors.accentSoft }]}>
            <MaterialCommunityIcons color={colors.partial} name="fire" size={25} />
          </View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>{copy.streakLabel}</Text>
        </View>
        <Text style={[styles.streakNumber, { color: colors.primaryDark }]} accessibilityLabel={`${habits.cleanStreak} ${habits.cleanStreak === 1 ? copy.day : copy.days}`} testID="refuge-streak-value">
          {habits.cleanStreak}
        </Text>
        <Text style={[styles.streakTitle, { color: colors.text }]}>{copy.streakTitle}</Text>
        <View style={[styles.bestRow, { borderTopColor: colors.border }]}>
          <MaterialCommunityIcons color={colors.partial} name="trophy-outline" size={18} />
          <Text style={[styles.bestLabel, { color: colors.muted }]}>{copy.best}</Text>
          <Text style={[styles.bestValue, { color: colors.text }]}>{habits.bestCleanStreak}</Text>
        </View>
        <Text style={[styles.encouragement, { color: colors.muted }]}>{copy.encouragement}</Text>
      </InfoCard>

      <InfoCard style={styles.accountabilityCard} tone="outline">
        <View style={[styles.accountabilityIcon, { backgroundColor: colors.surfaceAlt }]}>
          <MaterialCommunityIcons color={colors.primaryDark} name="account-heart-outline" size={23} />
        </View>
        <Text style={[styles.accountabilityTitle, { color: colors.text }]}>{copy.accountabilityTitle}</Text>
        <Text style={[styles.accountabilityBody, { color: colors.muted }]}>{copy.accountabilityBody}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/trusted-person")}
          style={({ pressed }) => [styles.accountabilityAction, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }, pressed && styles.pressed]}
          testID="refuge-accountability-link"
        >
          <Text style={[styles.actionText, { color: colors.primaryDark }]}>{copy.accountabilityAction}</Text>
          <MaterialCommunityIcons color={colors.primaryDark} name="arrow-right" size={19} />
        </Pressable>
      </InfoCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  streakCard: { gap: 12, padding: 22 },
  streakTop: { alignItems: "center", flexDirection: "row", gap: 10 },
  fireBadge: { alignItems: "center", borderRadius: 16, height: 48, justifyContent: "center", width: 48 },
  eyebrow: { fontFamily: fonts.label, fontSize: 11, letterSpacing: 1.3 },
  streakNumber: { fontFamily: fonts.display, fontSize: 76, lineHeight: 86, marginTop: 2 },
  streakTitle: { fontFamily: fonts.heading, fontSize: 21, lineHeight: 28, marginTop: -8 },
  bestRow: { alignItems: "center", borderTopWidth: StyleSheet.hairlineWidth, flexDirection: "row", gap: 9, marginTop: 8, paddingTop: 14 },
  bestLabel: { flex: 1, fontFamily: fonts.body, fontSize: 13 },
  bestValue: { fontFamily: fonts.heading, fontSize: 15 },
  encouragement: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20 },
  accountabilityCard: { gap: 10, padding: 18 },
  accountabilityIcon: { alignItems: "center", borderRadius: 15, height: 48, justifyContent: "center", width: 48 },
  accountabilityTitle: { fontFamily: fonts.heading, fontSize: 19, lineHeight: 25, marginTop: 2 },
  accountabilityBody: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20 },
  accountabilityAction: { alignItems: "center", borderRadius: 15, borderWidth: 1, flexDirection: "row", justifyContent: "space-between", marginTop: 5, minHeight: 52, paddingHorizontal: 15 },
  actionText: { fontFamily: fonts.label, fontSize: 12 },
  pressed: { opacity: 0.75 },
});
