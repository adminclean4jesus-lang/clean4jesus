import { Platform } from "react-native";
import { getHabits, type HabitState } from "@/features/habits/habitService";
import type { SupportedLanguage } from "@/features/i18n/i18n";
import { getJson, storageKeys } from "@/services/storage";
import { getDailyDevotionalFallback } from "./dailyDevotionalFallback";
import { DevotionalHomeWidget } from "./DevotionalHomeWidget";
import { getLocalDateKey, readCachedDailyDevotional } from "./dailyDevotionalService";
import { updateDevotionalWidget } from "../../../modules/clean4jesus-ios-protection";
import type { Devotional } from "@/types/devotional";

function streakForToday(habits: HabitState, dateKey: string): number {
  if (!habits.lastDevotionalReadDate) return 0;
  const today = new Date(`${dateKey}T00:00:00`);
  const last = new Date(`${habits.lastDevotionalReadDate}T00:00:00`);
  const days = Math.round((today.getTime() - last.getTime()) / 86_400_000);
  return days >= 0 && days <= 1 ? habits.devotionalStreak : 0;
}

const labels = { es: "días en racha", en: "day streak", fr: "jours de suite", pt: "dias de sequência" } as const;
const shortLabels = { es: "días", en: "days", fr: "jours", pt: "dias" } as const;

async function publishWidget(devotional: Devotional, habits: HabitState, language: SupportedLanguage) {
  const payload = {
    appLabel: "Clean4Jesus",
    reference: devotional.reference,
    shortStreakLabel: shortLabels[language],
    streak: streakForToday(habits, getLocalDateKey()),
    streakLabel: labels[language],
    verse: devotional.verse,
  };
  if (Platform.OS === "ios") DevotionalHomeWidget.updateSnapshot(payload);
  if (Platform.OS === "android") await updateDevotionalWidget(payload);
}

export async function syncDevotionalHomeWidget(
  devotional?: Devotional,
  habitsOverride?: HabitState,
  languageOverride?: SupportedLanguage,
) {
  const language = languageOverride ?? await getJson<SupportedLanguage>(storageKeys.languagePreference, "es");
  const today = getLocalDateKey();
  const daily = devotional ?? await readCachedDailyDevotional(language, today) ?? getDailyDevotionalFallback(language);
  const habits = habitsOverride ?? await getHabits();
  await publishWidget(daily, habits, language);
}
