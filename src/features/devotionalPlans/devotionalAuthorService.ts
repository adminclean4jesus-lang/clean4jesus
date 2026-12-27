import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { DevotionalAuthorPage } from "@/types/devotionalPlan";

function isAuthorPage(value: unknown): value is DevotionalAuthorPage {
  if (!value || typeof value !== "object") return false;
  const page = value as Partial<DevotionalAuthorPage>;
  return typeof page.slug === "string"
    && typeof page.displayName === "string"
    && typeof page.bio === "string"
    && Number.isInteger(page.devotionalCount)
    && Number.isInteger(page.followerCount)
    && typeof page.isFollowing === "boolean"
    && typeof page.isSelf === "boolean"
    && Array.isArray(page.plans)
    && page.plans.every((plan) => typeof plan.id === "string" && typeof plan.title === "string" && typeof plan.subtitle === "string" && Number.isInteger(plan.dayCount));
}

export async function getDevotionalAuthorPage(slug: string): Promise<DevotionalAuthorPage | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await getSupabaseClient().rpc("get_devotional_author_page", { p_slug: slug });
  if (error) throw error;
  if (!data || typeof data !== "object") return null;
  const payload = data as { author?: unknown; plans?: unknown };
  if (!payload.author || !Array.isArray(payload.plans)) return null;
  const page = { ...(payload.author as object), plans: payload.plans };
  if (!isAuthorPage(page)) throw new Error("Invalid devotional author response");
  return page;
}

export async function setDevotionalAuthorFollow(slug: string, following: boolean) {
  const { data, error } = await getSupabaseClient().rpc(
    following ? "follow_devotional_author" : "unfollow_devotional_author",
    { p_slug: slug },
  );
  if (error) throw error;
  if (data !== true) throw new Error("No pudimos actualizar el seguimiento.");
}
