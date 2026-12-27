import { MaterialCommunityIcons } from "@/components/MaterialCommunityIcon";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { AppHeader } from "@/components/AppHeader";
import { AppLoadingExperience } from "@/components/AppLoadingExperience";
import { InfoCard } from "@/components/InfoCard";
import { PrimaryButton } from "@/components/PrimaryButton";
import { Screen } from "@/components/Screen";
import { useAuth } from "@/features/auth/AuthProvider";
import { useAppAppearance } from "@/features/appearance/AppearanceProvider";
import { getDevotionalAuthorPage, setDevotionalAuthorFollow } from "@/features/devotionalPlans/devotionalAuthorService";
import { CommunityLegalGate } from "@/features/legal/CommunityLegalGate";
import { useI18n } from "@/features/i18n/I18nProvider";
import type { SupportedLanguage } from "@/features/i18n/i18n";
import { fonts } from "@/theme";
import type { DevotionalAuthorPage } from "@/types/devotionalPlan";

export default function DevotionalAuthorScreen() {
  const { colors } = useAppAppearance();
  const { language } = useI18n();
  const { status, user } = useAuth();
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const copy = authorCopy(language);
  const styles = StyleSheet.create({
    avatar: { alignItems: "center", backgroundColor: colors.accentSoft, borderRadius: 34, height: 68, justifyContent: "center", width: 68 },
    avatarText: { color: colors.primary, fontFamily: fonts.display, fontSize: 27 },
    bio: { color: colors.muted, fontFamily: fonts.body, fontSize: 15, lineHeight: 23 },
    card: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 22, borderWidth: 1, gap: 12, padding: 16 },
    error: { color: colors.muted, fontFamily: fonts.body, lineHeight: 22 },
    name: { color: colors.text, fontFamily: fonts.display, fontSize: 25, lineHeight: 31 },
    plan: { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: "row", gap: 12, paddingVertical: 14 },
    planBody: { color: colors.muted, fontFamily: fonts.body, fontSize: 13, lineHeight: 19, marginTop: 3 },
    planTitle: { color: colors.text, flex: 1, fontFamily: fonts.heading, fontSize: 16, lineHeight: 22 },
    sectionLabel: { color: colors.primary, fontFamily: fonts.label, fontSize: 12, letterSpacing: 1, textTransform: "uppercase" },
    stat: { alignItems: "center", backgroundColor: colors.surfaceAlt, borderRadius: 18, flex: 1, gap: 2, padding: 13 },
    statNumber: { color: colors.text, fontFamily: fonts.display, fontSize: 23 },
    statLabel: { color: colors.muted, fontFamily: fonts.label, fontSize: 11, textAlign: "center" },
    stats: { flexDirection: "row", gap: 10 },
  });
  const [page, setPage] = useState<DevotionalAuthorPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [following, setFollowing] = useState(false);
  const [savingFollow, setSavingFollow] = useState(false);

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(false);
    try {
      const next = await getDevotionalAuthorPage(String(slug));
      setPage(next);
      setFollowing(Boolean(next?.isFollowing));
      setError(!next);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => { void load(); }, [load]);

  async function handleFollow() {
    if (!page) return;
    if (status !== "authenticated" || !user) {
      router.push("/");
      return;
    }
    const next = !following;
    setFollowing(next);
    setSavingFollow(true);
    try {
      await setDevotionalAuthorFollow(page.slug, next);
      setPage((current) => current ? {
        ...current,
        followerCount: Math.max(0, current.followerCount + (next ? 1 : -1)),
        isFollowing: next,
      } : current);
    } catch {
      setFollowing(!next);
      Alert.alert(copy.followErrorTitle, copy.followError);
    } finally {
      setSavingFollow(false);
    }
  }

  if (loading) return <AppLoadingExperience layout="contextual" message={copy.loading} />;

  return (
    <Screen>
      <AppHeader eyebrow={copy.eyebrow} icon="account-heart-outline" title={page?.displayName ?? copy.title} />
      {error || !page ? (
        <InfoCard tone="outline"><Text style={styles.error}>{copy.loadError}</Text></InfoCard>
      ) : (
        <>
          <View style={styles.card}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{page.displayName.slice(0, 1).toUpperCase()}</Text></View>
            <Text style={styles.name}>{page.displayName}</Text>
            <Text style={styles.bio}>{page.bio}</Text>
            <View style={styles.stats}>
              <View style={styles.stat}><Text style={styles.statNumber}>{page.devotionalCount}</Text><Text style={styles.statLabel}>{copy.devotionals}</Text></View>
              <View style={styles.stat}><Text style={styles.statNumber}>{page.followerCount}</Text><Text style={styles.statLabel}>{copy.followers}</Text></View>
            </View>
            {!page.isSelf ? status === "authenticated" ? (
              <CommunityLegalGate>
                <PrimaryButton label={savingFollow ? copy.saving : following ? copy.following : copy.follow} disabled={savingFollow} onPress={() => void handleFollow()} />
              </CommunityLegalGate>
            ) : (
              <PrimaryButton label={copy.loginToFollow} onPress={() => router.push("/")} />
            ) : null}
          </View>
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>{copy.published}</Text>
            {page.plans.map((plan, index) => (
              <Pressable key={plan.id} onPress={() => router.push(`/plans/${plan.id}`)} style={[styles.plan, index === page.plans.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.planTitle}>{plan.title}</Text>
                  <Text style={styles.planBody}>{plan.subtitle}</Text>
                  <Text style={styles.planBody}>{plan.dayCount} {copy.days}</Text>
                </View>
                <MaterialCommunityIcons color={colors.primary} name="chevron-right" size={22} />
              </Pressable>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}

function authorCopy(language: SupportedLanguage) {
  const copy = {
    es: { eyebrow: "Autor", title: "Perfil de autor", loading: "Cargando perfil de autor...", loadError: "No pudimos cargar este perfil de autor.", devotionals: "devocionales", followers: "seguidores", published: "Devocionales publicados", days: "días", follow: "Seguir", following: "Siguiendo", saving: "Guardando...", loginToFollow: "Inicia sesión para seguir", followErrorTitle: "No se guardó el cambio", followError: "Revisa tu conexión e inténtalo de nuevo." },
    en: { eyebrow: "Author", title: "Author profile", loading: "Loading author profile...", loadError: "We couldn't load this author profile.", devotionals: "devotionals", followers: "followers", published: "Published devotionals", days: "days", follow: "Follow", following: "Following", saving: "Saving...", loginToFollow: "Sign in to follow", followErrorTitle: "Couldn't save this change", followError: "Check your connection and try again." },
    fr: { eyebrow: "Auteur", title: "Profil de l’auteur", loading: "Chargement du profil...", loadError: "Impossible de charger ce profil.", devotionals: "dévotionnels", followers: "abonnés", published: "Dévotionnels publiés", days: "jours", follow: "Suivre", following: "Abonné", saving: "Enregistrement...", loginToFollow: "Connectez-vous pour suivre", followErrorTitle: "Modification non enregistrée", followError: "Vérifiez votre connexion et réessayez." },
    pt: { eyebrow: "Autor", title: "Perfil do autor", loading: "Carregando perfil do autor...", loadError: "Não foi possível carregar este perfil.", devotionals: "devocionais", followers: "seguidores", published: "Devocionais publicados", days: "dias", follow: "Seguir", following: "Seguindo", saving: "Salvando...", loginToFollow: "Entre para seguir", followErrorTitle: "Não foi possível salvar", followError: "Verifique sua conexão e tente novamente." },
  } satisfies Record<SupportedLanguage, Record<string, string>>;
  return copy[language];
}
