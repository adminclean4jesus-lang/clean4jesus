import { MaterialCommunityIcons } from "@/components/MaterialCommunityIcon";
import { flowText } from "@/features/i18n/flowText";
import { useI18n } from "@/features/i18n/I18nProvider";
import { fonts } from "@/theme";
import Share from "react-native-share";
import { useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  Modal,
  Pressable,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import ViewShot, { type ViewShotRef } from "react-native-view-shot";

export type DevotionalShareCardProps = {
  dayLabel: string;
  onClose: () => void;
  planTitle: string;
  quote: string;
  reference?: string;
  visible: boolean;
};

const logo = require("../../../assets/icon.png");

export function DevotionalShareAction(props: Omit<DevotionalShareCardProps, "onClose" | "visible">) {
  const { language } = useI18n();
  const [previewOpen, setPreviewOpen] = useState(false);
  if (Platform.OS === "web") return null;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={() => setPreviewOpen(true)}
        style={({ pressed }) => [styles.shareButton, pressed && styles.pressed]}
      >
        <MaterialCommunityIcons color="#071F52" name="share-variant-outline" size={20} />
        <Text style={styles.shareButtonText}>{flowText(language, "share.openPreview")}</Text>
      </Pressable>
      <DevotionalShareCardPreview {...props} onClose={() => setPreviewOpen(false)} visible={previewOpen} />
    </>
  );
}

export function DevotionalShareCardPreview({
  dayLabel,
  onClose,
  planTitle,
  quote,
  reference,
  visible,
}: DevotionalShareCardProps) {
  const { language } = useI18n();
  const [sharing, setSharing] = useState(false);
  const cardRef = useRef<ViewShotRef>(null);
  const window = Dimensions.get("window");
  const cardWidth = Math.max(150, Math.min(320, window.width - 64, (window.height - 300) * 9 / 16));

  async function shareCard() {
    if (sharing) return;
    setSharing(true);
    try {
      const imageUri = await cardRef.current?.capture();
      if (!imageUri) throw new Error("share_card_capture_failed");
      onClose();
      await Share.open({
        title: flowText(language, "share.title"),
        message: flowText(language, "share.message", { plan: planTitle, day: dayLabel }),
        url: imageUri,
        type: "image/png",
        filename: "clean4jesus-plan.png",
        useInternalStorage: true,
      });
    } catch {
      Alert.alert(flowText(language, "share.errorTitle"), flowText(language, "share.errorBody"));
    } finally {
      setSharing(false);
    }
  }

  return (
      <Modal
        animationType="fade"
        onRequestClose={onClose}
        transparent
        visible={visible}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text accessibilityRole="header" style={styles.modalTitle}>
              {flowText(language, "share.previewTitle")}
            </Text>
            <Text style={styles.modalHint}>{flowText(language, "share.previewHint")}</Text>

            <ViewShot
              ref={cardRef}
              options={{ format: "png", quality: 1, result: "tmpfile" }}
              style={[styles.cardFrame, { width: cardWidth, height: cardWidth * 16 / 9 }]}
            >
              <View collapsable={false} style={styles.card}>
                <View style={styles.cardTopLine} />
                <View style={styles.brand}>
                  <Image accessibilityLabel="Clean4Jesus" source={logo} style={styles.logo} />
                  <Text style={styles.brandName}>Clean4Jesus</Text>
                </View>

                <View style={styles.cardContent}>
                  <Text style={styles.cardKicker}>{dayLabel}</Text>
                  <Text numberOfLines={4} style={styles.cardTitle}>{planTitle}</Text>
                  <View style={styles.goldRule} />
                  <Text numberOfLines={6} style={styles.cardQuote}>{quote}</Text>
                  {reference ? <Text numberOfLines={2} style={styles.cardReference}>{reference}</Text> : null}
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.footerText}>{flowText(language, "share.footer")}</Text>
                  <Text style={styles.site}>clean4jesus.com</Text>
                </View>
              </View>
            </ViewShot>

            <Text style={styles.destinationHint}>{flowText(language, "share.destinationHint")}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: sharing }}
              disabled={sharing}
              onPress={() => void shareCard()}
              style={[styles.primaryButton, sharing && styles.disabledButton]}
            >
              <MaterialCommunityIcons color="#FFFFFF" name="share-variant" size={19} />
              <Text style={styles.primaryButtonText}>
                {flowText(language, sharing ? "share.preparing" : "share.shareCard")}
              </Text>
            </Pressable>
            <Pressable onPress={onClose} style={styles.cancelButton}>
              <Text style={styles.cancelText}>{flowText(language, "common.cancel")}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
  );
}

const styles = StyleSheet.create({
  shareButton: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: "#EAF0FA",
    borderColor: "#D7DEEA",
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    minHeight: 54,
    paddingHorizontal: 16,
  },
  shareButtonText: { color: "#071F52", fontFamily: fonts.heading, fontSize: 15 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  backdrop: {
    alignItems: "center",
    backgroundColor: "rgba(5, 14, 34, 0.78)",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  sheet: {
    alignItems: "center",
    backgroundColor: "#FBFAF7",
    borderRadius: 28,
    gap: 11,
    maxHeight: "96%",
    paddingHorizontal: 18,
    paddingVertical: 20,
    width: "100%",
  },
  modalTitle: { color: "#101B35", fontFamily: fonts.heading, fontSize: 21, textAlign: "center" },
  modalHint: { color: "#596170", fontFamily: fonts.body, fontSize: 13, lineHeight: 18, textAlign: "center" },
  cardFrame: { borderRadius: 17, overflow: "hidden" },
  card: { backgroundColor: "#FBFAF7", flex: 1, justifyContent: "space-between", padding: 21 },
  cardTopLine: { backgroundColor: "#B8842B", height: 4, left: 0, position: "absolute", right: 0, top: 0 },
  brand: { alignItems: "center", flexDirection: "row", gap: 9 },
  logo: { borderRadius: 12, height: 36, width: 36 },
  brandName: { color: "#071F52", fontFamily: fonts.heading, fontSize: 15 },
  cardContent: { gap: 12, paddingVertical: 20 },
  cardKicker: { color: "#8B641C", fontFamily: fonts.label, fontSize: 12, letterSpacing: 1.1, textTransform: "uppercase" },
  cardTitle: { color: "#071F52", fontFamily: fonts.display, fontSize: 27, lineHeight: 33 },
  goldRule: { backgroundColor: "#B8842B", height: 3, marginVertical: 2, width: 42 },
  cardQuote: { color: "#343D4F", fontFamily: fonts.body, fontSize: 17, lineHeight: 25 },
  cardReference: { color: "#8B641C", fontFamily: fonts.heading, fontSize: 12, lineHeight: 18 },
  cardFooter: { borderTopColor: "#E4E1D9", borderTopWidth: 1, gap: 4, paddingTop: 11 },
  footerText: { color: "#596170", fontFamily: fonts.body, fontSize: 10 },
  site: { color: "#071F52", fontFamily: fonts.heading, fontSize: 10 },
  destinationHint: { color: "#596170", fontFamily: fonts.body, fontSize: 12, lineHeight: 17, textAlign: "center" },
  primaryButton: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: "#071F52",
    borderRadius: 18,
    flexDirection: "row",
    gap: 9,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 16,
  },
  primaryButtonText: { color: "#FFFFFF", fontFamily: fonts.heading, fontSize: 15 },
  disabledButton: { opacity: 0.6 },
  cancelButton: { minHeight: 38, justifyContent: "center", paddingHorizontal: 18 },
  cancelText: { color: "#071F52", fontFamily: fonts.heading, fontSize: 14 },
});
