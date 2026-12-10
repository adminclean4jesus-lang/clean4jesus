import { useLocalSearchParams, useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, AppState, Pressable, StyleSheet, Text, View } from "react-native";

import { MaterialCommunityIcons } from "@/components/MaterialCommunityIcon";
import { InfoCard } from "@/components/InfoCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { OfficialBrandMark } from "@/components/OfficialBrandMark";
import { useAppAppearance } from "@/features/appearance/AppearanceProvider";
import { hasPin } from "@/features/pin/pinService";
import { openAndroidAccessibilitySettings } from "@/features/shield/androidProtectionService";
import { enableShield } from "@/features/shield/shieldService";
import {
  isAccessibilityInterventionActive,
  hasAccessibilityDisclosureConsent,
  isLocalDnsVpnActive,
  markAccessibilityOnboardingCompleted,
  recordAccessibilityDisclosureConsent,
  startLocalDnsVpn,
} from "@/features/shield/localDnsVpnService";
import { fonts, ThemeColors } from "@/theme";

type SetupStep = "vpn" | "accessibility";

export default function AndroidProtectionScreen() {
  const router = useRouter();
  const { step } = useLocalSearchParams<{ step?: SetupStep }>();
  const { colors } = useAppAppearance();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [vpnReady, setVpnReady] = useState(false);
  const [accessibilityReady, setAccessibilityReady] = useState(false);
  const [disclosureConsentLoaded, setDisclosureConsentLoaded] = useState(false);
  const [disclosureAccepted, setDisclosureAccepted] = useState(false);
  const [disclosureChecked, setDisclosureChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const finishingRef = useRef(false);
  const currentStep: SetupStep = step === "accessibility" ? "accessibility" : "vpn";

  const refresh = useCallback(async () => {
    const [vpn, accessibility] = await Promise.all([
      isLocalDnsVpnActive(),
      isAccessibilityInterventionActive(),
    ]);
    setVpnReady(vpn);
    setAccessibilityReady(accessibility);
    return { accessibility, vpn };
  }, []);

  useEffect(() => {
    void refresh();
    void hasAccessibilityDisclosureConsent().then((accepted) => {
      setDisclosureAccepted(accepted);
      setDisclosureChecked(accepted);
      setDisclosureConsentLoaded(true);
    });
  }, [refresh]);
  useEffect(() => {
    if (currentStep === "accessibility" && vpnReady && accessibilityReady && disclosureConsentLoaded && disclosureAccepted) {
      void finish({ accessibility: true, vpn: true });
    }
  }, [accessibilityReady, currentStep, disclosureAccepted, disclosureConsentLoaded, vpnReady]);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      void refresh().then((status) => {
        if (currentStep === "accessibility" && status.vpn && status.accessibility && disclosureConsentLoaded && disclosureAccepted) {
          void finish(status);
        }
      });
    });
    return () => subscription.remove();
  }, [currentStep, disclosureAccepted, disclosureConsentLoaded, refresh]);

  async function activateVpn() {
    setBusy(true);
    try {
      const active = await startLocalDnsVpn();
      await refresh();
      if (!active) Alert.alert("No se pudo activar la VPN", "Inténtalo de nuevo. Si Android solicita permiso, acéptalo para continuar.");
    } finally {
      setBusy(false);
    }
  }

  async function finish(knownStatus?: { accessibility: boolean; vpn: boolean }) {
    if (finishingRef.current) return;
    finishingRef.current = true;
    setBusy(true);
    try {
      const [pin, status, disclosureAcceptedNow] = await Promise.all([
        hasPin(),
        knownStatus ? Promise.resolve(knownStatus) : refresh(),
        hasAccessibilityDisclosureConsent(),
      ]);
      if (!disclosureAcceptedNow) {
        Alert.alert("Falta tu consentimiento", "Lee la explicación de Accesibilidad y acéptala antes de activar este permiso.");
        return;
      }
      if (!pin || !status.vpn || !status.accessibility) {
        Alert.alert("Aún falta un paso", "Activa la VPN local y Accesibilidad para terminar de preparar tu refugio.");
        return;
      }
      await markAccessibilityOnboardingCompleted();
      await enableShield();
      const notificationPermission = await Notifications.getPermissionsAsync();
      if (!notificationPermission.granted) {
        await Notifications.requestPermissionsAsync();
      }
      router.replace("/(tabs)");
    } finally {
      finishingRef.current = false;
      setBusy(false);
    }
  }

  const accessibilityStep = currentStep === "accessibility";

  async function acceptDisclosureAndOpenSettings() {
    if (!disclosureAccepted && !disclosureChecked) return;
    setBusy(true);
    try {
      if (!disclosureAccepted) {
        await recordAccessibilityDisclosureConsent();
        setDisclosureAccepted(true);
      }
      await openAndroidAccessibilitySettings();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <View style={styles.brandRow}><OfficialBrandMark size={44} /><Text style={styles.brandName}>Clean4Jesus</Text></View>
      <Text style={styles.kicker}>PREPARA TU REFUGIO</Text>
      <Text style={styles.title}>{accessibilityStep ? "Activa Accesibilidad" : "Activa tu VPN local"}</Text>
      <Text style={styles.body}>
        {accessibilityStep
          ? "Este paso permite mostrar la pantalla de interrupción en Chrome, la búsqueda de Google y redes sociales. Tus apps bancarias quedan fuera de este alcance."
          : "La VPN local bloquea dominios para adultos. Android mostrará un único aviso: tócala y elige Permitir."}
      </Text>

      <InfoCard tone="outline" style={styles.card}>
        <View style={styles.icon}><MaterialCommunityIcons color={colors.primaryDark} name={accessibilityStep ? "access-point" : "shield-outline"} size={30} /></View>
        {accessibilityStep ? <>
          <Text style={styles.disclosureEyebrow}>ANTES DE ACTIVAR EL PERMISO</Text>
          <Text style={styles.cardTitle}>Cómo usa Clean4Jesus Accesibilidad</Text>
          <Text style={styles.cardBody}>Analizamos en este teléfono el texto visible en Chrome, la búsqueda de Google y las redes sociales que proteges para detectar señales de pornografía o contenido para adultos. El texto y tu historial no se guardan ni se envían.</Text>
          <Text style={styles.cardBody}>Si activas el modo de acompañamiento, se envía una señal técnica genérica de interrupción vinculada a este dispositivo. No incluye el texto, el historial ni el nombre de la app; si corresponde, puede generar un aviso genérico a tu persona de confianza.</Text>
          <Text style={styles.cardTitle}>En Ajustes de Android</Text>
          <Text style={styles.cardBody}>1. Toca “Accesibilidad”.{"\n"}2. Elige Clean4Jesus.{"\n"}3. Activa “Usar Clean4Jesus” y vuelve aquí. Clean4Jesus cuidará automáticamente la compatibilidad al abrir una app bancaria.{"\n\n"}Al terminar, permite los avisos: Android los usará para guiarte de vuelta al Refugio.</Text>
          {disclosureAccepted ? (
            <View style={styles.acceptedRow}><MaterialCommunityIcons color={colors.success} name="check-circle" size={20} /><Text style={styles.acceptedText}>Ya aceptaste esta explicación.</Text></View>
          ) : (
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: disclosureChecked }} onPress={() => setDisclosureChecked((checked) => !checked)} style={styles.consentRow}>
              <View style={[styles.checkbox, disclosureChecked && styles.checkboxChecked]}>
                {disclosureChecked ? <Text style={styles.checkboxMark}>✓</Text> : null}
              </View>
              <Text style={styles.consentText}>Entiendo y acepto este uso de Accesibilidad para activar la protección.</Text>
            </Pressable>
          )}
          <PrimaryButton disabled={busy || (!disclosureAccepted && !disclosureChecked) || !disclosureConsentLoaded} label={disclosureAccepted ? "Abrir Accesibilidad" : "Aceptar y abrir Ajustes"} onPress={() => void acceptDisclosureAndOpenSettings()} />
          <PrimaryButton disabled={busy} label="Ahora no" onPress={() => router.replace("/(tabs)")} variant="ghost" />
          <PrimaryButton disabled={busy || !accessibilityReady || !disclosureAccepted} label="Entrar a Clean4Jesus" onPress={() => void finish()} />
          {!vpnReady ? <PrimaryButton disabled={busy} label="Volver a activar VPN" onPress={() => router.replace("/android-protection?step=vpn")} variant="ghost" /> : null}
        </> : <>
          <Text style={styles.cardTitle}>Solo un toque</Text>
          <Text style={styles.cardBody}>Toca el botón, acepta el aviso de conexión de Android y regresa automáticamente a este paso.</Text>
          <PrimaryButton disabled={busy || vpnReady} label={vpnReady ? "VPN local activada" : "Activar VPN local"} onPress={() => void activateVpn()} />
          <PrimaryButton disabled={!vpnReady} label="Siguiente: Accesibilidad" onPress={() => router.replace("/android-protection?step=accessibility")} variant="ghost" />
        </>}
      </InfoCard>

      <View style={styles.statusRow}>
        <Status label="VPN local" ready={vpnReady} />
        <Status label="Accesibilidad" ready={accessibilityReady} />
      </View>
    </Screen>
  );
}

function Status({ label, ready }: { label: string; ready: boolean }) {
  const { colors } = useAppAppearance();
  return <View style={{ alignItems: "center", flexDirection: "row", gap: 7 }}><MaterialCommunityIcons color={ready ? colors.success : colors.muted} name={ready ? "check-circle" : "circle-outline"} size={18} /><Text style={{ color: colors.text, fontFamily: fonts.heading, fontSize: 12 }}>{label}</Text></View>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    brandRow: { alignItems: "center", flexDirection: "row", gap: 10, marginBottom: 8 },
    brandName: { color: colors.text, fontFamily: fonts.heading, fontSize: 20 },
    kicker: { color: colors.accent, fontFamily: fonts.label, fontSize: 11, letterSpacing: 1.3 },
    title: { color: colors.text, fontFamily: fonts.display, fontSize: 30, lineHeight: 38, marginTop: 9 },
    body: { color: colors.muted, fontFamily: fonts.body, fontSize: 15, lineHeight: 23, marginTop: 10 },
    card: { gap: 15, marginTop: 28, padding: 21 },
    icon: { alignItems: "center", backgroundColor: colors.accentSoft, borderRadius: 18, height: 60, justifyContent: "center", width: 60 },
    cardTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 21 },
    cardBody: { color: colors.muted, fontFamily: fonts.body, fontSize: 14, lineHeight: 22 },
    disclosureEyebrow: { color: colors.accent, fontFamily: fonts.label, fontSize: 11, letterSpacing: 1.1 },
    consentRow: { alignItems: "flex-start", flexDirection: "row", gap: 10, paddingVertical: 5 },
    checkbox: { alignItems: "center", backgroundColor: colors.surface, borderColor: colors.primaryDark, borderRadius: 4, borderWidth: 2, height: 26, justifyContent: "center", marginTop: 1, width: 26 },
    checkboxChecked: { backgroundColor: colors.primaryDark },
    checkboxMark: { color: colors.surface, fontFamily: fonts.heading, fontSize: 18, lineHeight: 20 },
    consentText: { color: colors.text, flex: 1, fontFamily: fonts.body, fontSize: 14, lineHeight: 21 },
    acceptedRow: { alignItems: "center", flexDirection: "row", gap: 8 },
    acceptedText: { color: colors.success, fontFamily: fonts.body, fontSize: 14 },
    statusRow: { gap: 14, marginTop: 24 },
  });
}
