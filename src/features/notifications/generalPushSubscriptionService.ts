import Constants from "expo-constants";
import * as Crypto from "expo-crypto";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { normalizeLanguage, type SupportedLanguage } from "@/features/i18n/i18n";
import { getSupabaseClient } from "@/lib/supabase";
import { getJson, setJson, storageKeys } from "@/services/storage";
import { deleteSecureItem, getSecureItem, setSecureItem } from "@/services/secureStorage";
import { ensureDevotionalReminderChannel } from "@/features/devotionalPlans/devotionalReminderService";

const INSTALLATION_ID_KEY = "clean4jesus.notifications.installationId";
const INSTALLATION_SECRET_KEY = "clean4jesus.notifications.installationSecret";
const CONSENT_VERSION = 1;

type SubscriptionState = {
  consentedAt: string | null;
  enabled: boolean;
  pendingRevocation: boolean;
};

const initialState: SubscriptionState = {
  consentedAt: null,
  enabled: false,
  pendingRevocation: false,
};

export async function getGeneralPushEnabled() {
  const state = await getJson<SubscriptionState>(storageKeys.generalPushSubscription, initialState);
  return state.enabled;
}

export async function setGeneralPushEnabled(enabled: boolean, language: SupportedLanguage) {
  const current = await getJson<SubscriptionState>(storageKeys.generalPushSubscription, initialState);
  if (!enabled) {
    await setJson(storageKeys.generalPushSubscription, {
      ...current,
      enabled: false,
      pendingRevocation: true,
    });
    await revokeRemoteSubscription();
    return false;
  }

  if (Platform.OS === "web") throw new Error("push_not_available_on_web");
  await ensureDevotionalReminderChannel();
  const permissions = await Notifications.getPermissionsAsync();
  const permission = permissions.granted
    ? permissions
    : await Notifications.requestPermissionsAsync();
  const allowed = permission.granted || permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
  if (!allowed) throw new Error("notification_permission_denied");

  const consentedAt = current.consentedAt ?? new Date().toISOString();
  await registerRemoteSubscription(consentedAt, language);

  await setJson(storageKeys.generalPushSubscription, {
    consentedAt,
    enabled: true,
    pendingRevocation: false,
  } satisfies SubscriptionState);
  return true;
}

export async function syncGeneralPushSubscription(language: SupportedLanguage) {
  const state = await getJson<SubscriptionState>(storageKeys.generalPushSubscription, initialState);
  if (state.pendingRevocation) {
    await revokeRemoteSubscription();
    return;
  }
  if (state.enabled) {
    try {
      const permission = await Notifications.getPermissionsAsync();
      if (!permission.granted && permission.ios?.status !== Notifications.IosAuthorizationStatus.PROVISIONAL) {
        await setJson(storageKeys.generalPushSubscription, { ...state, enabled: false, pendingRevocation: true });
        await revokeRemoteSubscription();
        return;
      }
      if (state.consentedAt) await registerRemoteSubscription(state.consentedAt, language);
    } catch {
      // Keep the local choice; a later foreground sync can refresh a rotated token.
    }
  }
}

async function registerRemoteSubscription(consentedAt: string, language: SupportedLanguage) {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) throw new Error("expo_project_id_missing");
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  const installationId = await getOrCreateInstallationId();
  const secret = await getOrCreateInstallationSecret();
  const { error } = await getSupabaseClient().functions.invoke("general-push-subscription", {
    body: {
      action: "register",
      consentVersion: CONSENT_VERSION,
      consentedAt,
      installationId,
      language: normalizeLanguage(language),
      platform: Platform.OS,
      secret,
      token,
    },
  });
  if (error) throw error;
}

async function revokeRemoteSubscription() {
  const installationId = await getSecureItem(INSTALLATION_ID_KEY);
  const secret = await getSecureItem(INSTALLATION_SECRET_KEY);
  if (!installationId || !secret) {
    await setJson(storageKeys.generalPushSubscription, initialState);
    return;
  }

  const { error } = await getSupabaseClient().functions.invoke("general-push-subscription", {
    body: { action: "revoke", installationId, secret },
  });
  if (error) throw error;
  await Promise.all([
    deleteSecureItem(INSTALLATION_ID_KEY),
    deleteSecureItem(INSTALLATION_SECRET_KEY),
  ]);
  await setJson(storageKeys.generalPushSubscription, initialState);
}

async function getOrCreateInstallationId() {
  const current = await getSecureItem(INSTALLATION_ID_KEY);
  if (current) return current;
  const next = Crypto.randomUUID();
  await setSecureItem(INSTALLATION_ID_KEY, next);
  return next;
}

async function getOrCreateInstallationSecret() {
  const current = await getSecureItem(INSTALLATION_SECRET_KEY);
  if (current) return current;
  const next = `${Crypto.randomUUID().replaceAll("-", "")}${Crypto.randomUUID().replaceAll("-", "")}`;
  await setSecureItem(INSTALLATION_SECRET_KEY, next);
  return next;
}
