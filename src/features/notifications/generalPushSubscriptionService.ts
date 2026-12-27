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

type GeneralPushSetupErrorCode = "permission_denied" | "project_id_missing" | "device_token_unavailable" | "subscription_unavailable" | "service_auth_failed" | "service_rejected" | "service_unavailable";

export class GeneralPushSetupError extends Error {
  constructor(readonly code: GeneralPushSetupErrorCode) {
    super(code);
    this.name = "GeneralPushSetupError";
  }
}

export function getGeneralPushSetupErrorMessage(error: unknown, language: SupportedLanguage) {
  const code = error instanceof GeneralPushSetupError ? error.code : "subscription_unavailable";
  const copy = {
    es: {
      permission_denied: "Activa las notificaciones de Clean4Jesus en Ajustes del iPhone y vuelve a intentarlo.",
      project_id_missing: "La configuración de notificaciones de esta versión está incompleta. Instala una versión actualizada.",
      device_token_unavailable: "iOS no pudo registrar las notificaciones push. Revisa la conexión del iPhone y vuelve a intentarlo.",
      subscription_unavailable: "No se pudo registrar este iPhone en el servicio de notificaciones. Revisa la conexión y vuelve a intentarlo.",
      service_auth_failed: "El servicio de notificaciones rechazó la conexión. Inténtalo de nuevo más tarde.",
      service_rejected: "El servicio no pudo guardar el registro de este iPhone. Inténtalo de nuevo.",
      service_unavailable: "El servicio de notificaciones no está disponible. Inténtalo de nuevo más tarde.",
    },
    en: {
      permission_denied: "Allow Clean4Jesus notifications in iPhone Settings, then try again.",
      project_id_missing: "This version is missing notification configuration. Install an updated version.",
      device_token_unavailable: "iOS could not register push notifications. Check the iPhone connection and try again.",
      subscription_unavailable: "This iPhone could not be registered for notifications. Check the connection and try again.",
      service_auth_failed: "The notification service rejected the connection. Please try again later.",
      service_rejected: "The service could not save this iPhone registration. Please try again.",
      service_unavailable: "The notification service is unavailable. Please try again later.",
    },
    fr: {
      permission_denied: "Autorisez les notifications Clean4Jesus dans les réglages de l’iPhone, puis réessayez.",
      project_id_missing: "La configuration des notifications de cette version est incomplète. Installez une version mise à jour.",
      device_token_unavailable: "iOS n’a pas pu enregistrer les notifications push. Vérifiez la connexion de l’iPhone puis réessayez.",
      subscription_unavailable: "Cet iPhone n’a pas pu être enregistré pour les notifications. Vérifiez la connexion puis réessayez.",
      service_auth_failed: "Le service de notification a refusé la connexion. Réessayez plus tard.",
      service_rejected: "Le service n’a pas pu enregistrer cet iPhone. Réessayez.",
      service_unavailable: "Le service de notification est indisponible. Réessayez plus tard.",
    },
    pt: {
      permission_denied: "Permita as notificações do Clean4Jesus nos Ajustes do iPhone e tente novamente.",
      project_id_missing: "Esta versão está sem a configuração de notificações. Instale uma versão atualizada.",
      device_token_unavailable: "O iOS não conseguiu registrar as notificações push. Verifique a conexão do iPhone e tente novamente.",
      subscription_unavailable: "Não foi possível registrar este iPhone para notificações. Verifique a conexão e tente novamente.",
      service_auth_failed: "O serviço de notificações rejeitou a conexão. Tente novamente mais tarde.",
      service_rejected: "O serviço não conseguiu salvar o registro deste iPhone. Tente novamente.",
      service_unavailable: "O serviço de notificações está indisponível. Tente novamente mais tarde.",
    },
  }[language];
  return copy[code];
}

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

  if (Platform.OS === "web") throw new GeneralPushSetupError("subscription_unavailable");
  await ensureDevotionalReminderChannel();
  const permissions = await Notifications.getPermissionsAsync();
  const permission = permissions.granted
    ? permissions
    : await Notifications.requestPermissionsAsync();
  const allowed = permission.granted || permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
  if (!allowed) throw new GeneralPushSetupError("permission_denied");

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
  if (!projectId) throw new GeneralPushSetupError("project_id_missing");
  let token: string;
  try {
    token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch {
    throw new GeneralPushSetupError("device_token_unavailable");
  }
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
  if (error) throw new GeneralPushSetupError(classifySubscriptionError(error));
}

function classifySubscriptionError(error: unknown): GeneralPushSetupErrorCode {
  const context = error && typeof error === "object" && "context" in error
    ? (error as { context?: unknown }).context
    : undefined;
  const status = context instanceof Response ? context.status : undefined;
  if (status === 401 || status === 403) return "service_auth_failed";
  if (status !== undefined && status >= 500) return "service_unavailable";
  if (status !== undefined && status >= 400) return "service_rejected";
  return "subscription_unavailable";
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
