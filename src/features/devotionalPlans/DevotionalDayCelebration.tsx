import { MaterialCommunityIcons } from "@/components/MaterialCommunityIcon";
import { flowText } from "@/features/i18n/flowText";
import { useI18n } from "@/features/i18n/I18nProvider";
import { fonts } from "@/theme";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

type DevotionalDayCelebrationProps = {
  day: number;
  nextDay?: number;
  totalDays: number;
  onContinue: () => void;
  onReturn: () => void;
  onShare: () => void;
  planTitle: string;
  visible: boolean;
};

const logo = require("../../../assets/icon.png");

export function DevotionalDayCelebration({
  day,
  nextDay,
  totalDays,
  onContinue,
  onReturn,
  onShare,
  planTitle,
  visible,
}: DevotionalDayCelebrationProps) {
  const { language } = useI18n();
  const [reduceMotion, setReduceMotion] = useState(false);
  const scale = useRef(new Animated.Value(0.72)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!visible) {
      scale.setValue(0.72);
      opacity.setValue(0);
      return;
    }

    void AccessibilityInfo.announceForAccessibility(
      flowText(language, "completion.body", { day, title: planTitle }),
    );

    if (reduceMotion) {
      scale.setValue(1);
      opacity.setValue(1);
      return;
    }

    Animated.parallel([
      Animated.spring(scale, { damping: 12, mass: 0.7, stiffness: 150, toValue: 1, useNativeDriver: true }),
      Animated.timing(opacity, { duration: 240, toValue: 1, useNativeDriver: true }),
    ]).start();
  }, [day, language, opacity, planTitle, reduceMotion, scale, visible]);

  return (
    <Modal
      accessibilityViewIsModal
      animationType={reduceMotion ? "none" : "fade"}
      onRequestClose={onReturn}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Animated.View style={[styles.emblemWrap, { opacity, transform: [{ scale }] }]}>
            <View style={styles.emblemHalo}>
              <Image accessibilityLabel="Logo oficial de Clean4Jesus" source={logo} style={styles.logo} />
            </View>
            <MaterialCommunityIcons color="#B8842B" name="sparkles" size={27} style={styles.sparkle} />
          </Animated.View>

          <Text accessibilityRole="header" style={styles.title}>
            {flowText(language, "completion.title")}
          </Text>
          <Text style={styles.body}>
            {flowText(language, "completion.body", { day, title: planTitle })}
          </Text>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.min(100, (day / Math.max(1, totalDays)) * 100)}%` }]} />
          </View>

          <Pressable accessibilityRole="button" onPress={nextDay ? onContinue : onReturn} style={styles.primaryButton}>
            <Text style={styles.primaryText}>
              {nextDay
                ? flowText(language, "completion.continue", { day: nextDay })
                : flowText(language, "completion.return")}
            </Text>
            <MaterialCommunityIcons color="#FFFFFF" name={nextDay ? "arrow-right" : "book-open-variant"} size={19} />
          </Pressable>

          <Pressable accessibilityRole="button" onPress={onShare} style={styles.shareButton}>
            <MaterialCommunityIcons color="#071F52" name="share-variant-outline" size={19} />
            <Text style={styles.shareText}>{flowText(language, "completion.share")}</Text>
          </Pressable>

          {nextDay ? (
            <Pressable accessibilityRole="button" onPress={onReturn} style={styles.returnButton}>
              <Text style={styles.returnText}>{flowText(language, "completion.return")}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { alignItems: "center", backgroundColor: "rgba(4, 15, 43, 0.78)", flex: 1, justifyContent: "center", padding: 24 },
  sheet: { alignItems: "center", backgroundColor: "#FBFAF7", borderColor: "#E7E2D6", borderRadius: 30, borderWidth: 1, gap: 15, maxWidth: 430, paddingHorizontal: 24, paddingVertical: 30, width: "100%" },
  emblemWrap: { alignItems: "center", height: 110, justifyContent: "center", marginBottom: 2, width: 110 },
  emblemHalo: { alignItems: "center", backgroundColor: "#F9E8C6", borderColor: "#E0B85F", borderRadius: 38, borderWidth: 1, height: 88, justifyContent: "center", width: 88 },
  logo: { borderRadius: 22, height: 65, width: 65 },
  sparkle: { position: "absolute", right: -1, top: 0 },
  title: { color: "#071F52", fontFamily: fonts.display, fontSize: 26, lineHeight: 32, textAlign: "center" },
  body: { color: "#465064", fontFamily: fonts.body, fontSize: 16, lineHeight: 24, textAlign: "center" },
  progressTrack: { backgroundColor: "#E8EAF0", borderRadius: 8, height: 6, marginVertical: 2, overflow: "hidden", width: "100%" },
  progressFill: { backgroundColor: "#B8842B", borderRadius: 8, height: "100%" },
  primaryButton: { alignItems: "center", alignSelf: "stretch", backgroundColor: "#071F52", borderRadius: 18, flexDirection: "row", gap: 10, justifyContent: "center", minHeight: 54, paddingHorizontal: 14 },
  primaryText: { color: "#FFFFFF", fontFamily: fonts.heading, fontSize: 15 },
  shareButton: { alignItems: "center", alignSelf: "stretch", backgroundColor: "#EAF0FA", borderColor: "#D7DEEA", borderRadius: 18, borderWidth: 1, flexDirection: "row", gap: 9, justifyContent: "center", minHeight: 50, paddingHorizontal: 14 },
  shareText: { color: "#071F52", fontFamily: fonts.heading, fontSize: 14 },
  returnButton: { alignItems: "center", minHeight: 40, justifyContent: "center", paddingHorizontal: 14 },
  returnText: { color: "#596170", fontFamily: fonts.body, fontSize: 14 },
});
