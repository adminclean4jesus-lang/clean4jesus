import { NativeModules, Platform } from "react-native";

import { getJson, setJson, storageKeys } from "@/services/storage";

type Clean4JesusVpnModule = {
  getStatus: () => Promise<boolean>;
  isAccessibilityInterventionEnabled: () => Promise<boolean>;
  prepareAccessibilityInterventionSetup: () => Promise<boolean>;
  startDnsVpn: () => Promise<boolean>;
  stopDnsVpn: () => Promise<boolean>;
  syncLanguage?: (language: string) => Promise<boolean>;
};

const nativeVpn = NativeModules.Clean4JesusVpn as Clean4JesusVpnModule | undefined;

export async function isLocalDnsVpnActive(): Promise<boolean> {
  if (Platform.OS !== "android" || !nativeVpn) {
    return false;
  }

  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      if (await nativeVpn.getStatus()) return true;
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 120));
    }
    return false;
  } catch {
    return false;
  }
}

export async function startLocalDnsVpn(): Promise<boolean> {
  if (Platform.OS !== "android" || !nativeVpn) {
    return false;
  }

  try {
    const permissionAndStartConfirmed = Boolean(await nativeVpn.startDnsVpn());
    if (!permissionAndStartConfirmed) {
      return false;
    }

    return Boolean(await nativeVpn.getStatus());
  } catch {
    return false;
  }
}

export async function stopLocalDnsVpn(): Promise<boolean> {
  if (Platform.OS !== "android" || !nativeVpn) {
    return false;
  }

  try {
    return Boolean(await nativeVpn.stopDnsVpn());
  } catch {
    return false;
  }
}

export async function isAccessibilityInterventionActive(): Promise<boolean> {
  if (Platform.OS !== "android" || !nativeVpn) {
    return false;
  }

  try {
    return Boolean(await nativeVpn.isAccessibilityInterventionEnabled());
  } catch {
    return false;
  }
}

export async function prepareAccessibilityInterventionSetup(): Promise<boolean> {
  if (Platform.OS !== "android" || !nativeVpn) {
    return false;
  }

  try {
    return Boolean(await nativeVpn.prepareAccessibilityInterventionSetup());
  } catch {
    return false;
  }
}

export async function hasCompletedAccessibilityOnboarding(): Promise<boolean> {
  return getJson(storageKeys.accessibilityOnboardingCompleted, false);
}

export async function markAccessibilityOnboardingCompleted(): Promise<void> {
  await setJson(storageKeys.accessibilityOnboardingCompleted, true);
}

const ACCESSIBILITY_DISCLOSURE_VERSION = "2026-11-28-v2";

export async function hasAccessibilityDisclosureConsent(): Promise<boolean> {
  return (await getJson<string | null>(storageKeys.accessibilityDisclosureConsent, null)) === ACCESSIBILITY_DISCLOSURE_VERSION;
}

export async function recordAccessibilityDisclosureConsent(): Promise<void> {
  await setJson(storageKeys.accessibilityDisclosureConsent, ACCESSIBILITY_DISCLOSURE_VERSION);
}

export async function syncNativeLanguage(language: string): Promise<boolean> {
  if (Platform.OS !== "android" || !nativeVpn?.syncLanguage) return Platform.OS !== "android";
  try {
    return Boolean(await nativeVpn.syncLanguage(language));
  } catch {
    return false;
  }
}
