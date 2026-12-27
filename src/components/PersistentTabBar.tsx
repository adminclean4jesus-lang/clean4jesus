import { MaterialCommunityIcons } from "@/components/MaterialCommunityIcon";
import { useRouter, useSegments } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppAppearance } from "@/features/appearance/AppearanceProvider";
import { useI18n } from "@/features/i18n/I18nProvider";
import { uiText } from "@/features/i18n/uiText";
import { hasPin } from "@/features/pin/pinService";
import { isAccessibilityInterventionActive, isLocalDnsVpnActive } from "@/features/shield/localDnsVpnService";
import { getShieldState } from "@/features/shield/shieldService";
import { fonts } from "@/theme";

export const PERSISTENT_TAB_BAR_HEIGHT = 68;

type TabItem = {
  href: "/(tabs)/refuge" | "/(tabs)/devotional?mode=plans" | "/(tabs)/community" | "/settings";
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  key: "refugio" | "planes" | "comunidad" | "ajustes";
};

const TAB_ITEMS: TabItem[] = [
  { href: "/(tabs)/refuge", icon: "shield-check-outline", key: "refugio" },
  { href: "/(tabs)/devotional?mode=plans", icon: "book-open-page-variant-outline", key: "planes" },
  { href: "/(tabs)/community", icon: "account-group-outline", key: "comunidad" },
  { href: "/settings", icon: "cog-outline", key: "ajustes" },
];

export function PersistentTabBar() {
  const router = useRouter();
  const segments = useSegments();
  const insets = useSafeAreaInsets();
  const { colors } = useAppAppearance();
  const { language } = useI18n();
  const activeKey = getActiveTabKey(segments);
  const segmentKey = segments.join("/");
  const bottomInset = Math.max(insets.bottom, 10);
  const [protectionNeedsAttention, setProtectionNeedsAttention] = useState(false);

  const refreshProtection = useCallback(async () => {
    if (Platform.OS !== "android") {
      setProtectionNeedsAttention(false);
      return;
    }
    try {
      const [pin, shield] = await Promise.all([hasPin(), getShieldState()]);
      if (!pin || !shield.enabled) {
        setProtectionNeedsAttention(false);
        return;
      }
      const [vpn, accessibility] = await Promise.all([
        isLocalDnsVpnActive(),
        isAccessibilityInterventionActive(),
      ]);
      setProtectionNeedsAttention(!vpn || !accessibility);
    } catch {
      setProtectionNeedsAttention(true);
    }
  }, []);

  useEffect(() => {
    void refreshProtection();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void refreshProtection();
    });
    return () => subscription.remove();
  }, [refreshProtection, segmentKey]);

  return (
    <View
      style={[styles.safeArea, { backgroundColor: colors.surface, borderTopColor: colors.border, height: PERSISTENT_TAB_BAR_HEIGHT + bottomInset + (protectionNeedsAttention ? 50 : 0) }]}
      testID="persistent-tab-bar"
    >
      {protectionNeedsAttention ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/settings")}
          style={[styles.notice, { backgroundColor: colors.surfaceAlt }]}
          testID="protection-needs-attention"
        >
          <MaterialCommunityIcons color={colors.primary} name="information-outline" size={18} />
          <Text style={[styles.noticeText, { color: colors.text }]}>{noticeText(language)}</Text>
          <Text style={[styles.noticeAction, { color: colors.primary }]}>{reviewText(language)}</Text>
        </Pressable>
      ) : null}
      <View style={[styles.shell, { backgroundColor: colors.surface }]}>
        {TAB_ITEMS.map((item, index) => {
          const active = item.key === activeKey;
          const label = tabLabel(language, item.key);
          return (
            <Pressable
              accessibilityLabel={label}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              key={item.key}
              onPress={() => { if (!active) router.replace(item.href); }}
              android_ripple={{ color: "rgba(217,164,65,0.16)", borderless: false }}
              style={[styles.item, TAB_POSITION_STYLES[index], active && { backgroundColor: colors.accentSoft }]}
              testID={`persistent-tab-${item.key}`}
            >
              <MaterialCommunityIcons color={active ? colors.partial : colors.muted} name={item.icon} size={22} />
              <Text allowFontScaling={false} maxFontSizeMultiplier={1} numberOfLines={1} style={[styles.label, { color: active ? colors.partial : colors.muted }, active && styles.labelActive]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function getActiveTabKey(segments: string[]) {
  if (segments[0] === "(tabs)" && segments[1] === "refuge") return "refugio" as const;
  if (segments[0] === "plans") return "planes" as const;
  if (segments[0] === "settings") return "ajustes" as const;
  if (segments[0] !== "(tabs)") return null;
  const section = segments[1] ?? "index";
  if (section === "devotional") return "planes" as const;
  if (section === "community") return "comunidad" as const;
  return null;
}

function tabLabel(language: string, key: TabItem["key"]) {
  if (key === "refugio") return uiText(language as Parameters<typeof uiText>[0], "tabs.refuge");
  if (key === "planes") return ({ es: "Planes", en: "Plans", fr: "Plans", pt: "Planos" } as Record<string, string>)[language] ?? "Planes";
  if (key === "comunidad") return uiText(language as Parameters<typeof uiText>[0], "tabs.community");
  return ({ es: "Ajustes", en: "Settings", fr: "Réglages", pt: "Configurações" } as Record<string, string>)[language] ?? "Ajustes";
}

function noticeText(language: string) {
  if (language === "en") return "Protection needs attention.";
  if (language === "fr") return "La protection nécessite votre attention.";
  if (language === "pt") return "A proteção precisa de atenção.";
  return "La protección necesita atención.";
}

function reviewText(language: string) {
  if (language === "en") return "Review";
  if (language === "fr") return "Vérifier";
  if (language === "pt") return "Revisar";
  return "Revisar";
}

const styles = StyleSheet.create({
  safeArea: { bottom: 0, borderTopWidth: StyleSheet.hairlineWidth, elevation: 12, left: 0, position: "absolute", right: 0 },
  shell: { height: PERSISTENT_TAB_BAR_HEIGHT, position: "relative", width: "100%" },
  notice: { alignItems: "center", flexDirection: "row", gap: 8, minHeight: 42, paddingHorizontal: 12 },
  noticeText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 11 },
  noticeAction: { fontFamily: fonts.label, fontSize: 11 },
  item: { alignItems: "center", bottom: 7, borderRadius: 999, justifyContent: "center", paddingVertical: 6, position: "absolute", top: 7 },
  label: { fontFamily: fonts.label, fontSize: 10, includeFontPadding: false, lineHeight: 14, marginTop: 4, maxWidth: "100%", overflow: "hidden", textAlign: "center", width: "100%" },
  labelActive: { fontFamily: fonts.bodyMedium },
});

const TAB_POSITION_STYLES = [
  { left: 0, right: "75%" },
  { left: "25%", right: "50%" },
  { left: "50%", right: "25%" },
  { left: "75%", right: 0 },
] as const;
