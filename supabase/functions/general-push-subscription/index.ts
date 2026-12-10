import { createClient } from "https://esm.sh/@supabase/supabase-js@2.110.5";

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Origin": "*",
};

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const secretPattern = /^[A-Fa-f0-9]{64}$/;
const tokenPattern = /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]+\]$/;
const languages = new Set(["es", "en", "fr", "pt"]);

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const body = await readBody(request);
  if (!body) return json({ error: "invalid_request" }, 400);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SECRET_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "server_misconfigured" }, 500);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  if (body.action === "register") {
    if (!validRegistration(body)) return json({ error: "invalid_subscription" }, 400);
    const { error } = await admin.rpc("register_general_push_subscription", {
      p_consent_version: body.consentVersion,
      p_consented_at: body.consentedAt,
      p_expo_push_token: body.token,
      p_installation_id: body.installationId,
      p_language: body.language,
      p_platform: body.platform,
      p_secret: body.secret,
    });
    if (error) return json({ error: "subscription_rejected" }, error.code === "28000" ? 401 : 400);
    return json({ registered: true }, 200);
  }

  if (body.action === "revoke") {
    if (!hasOnlyKeys(body, ["action", "installationId", "secret"])
      || typeof body.installationId !== "string"
      || !uuidPattern.test(body.installationId)
      || typeof body.secret !== "string"
      || !secretPattern.test(body.secret)) return json({ error: "invalid_subscription" }, 400);
    const { error } = await admin.rpc("revoke_general_push_subscription", {
      p_installation_id: body.installationId,
      p_secret: body.secret,
    });
    if (error) return json({ error: "revocation_failed" }, error.code === "28000" ? 401 : 400);
    return json({ revoked: true }, 200);
  }

  return json({ error: "unsupported_action" }, 400);
});

function validRegistration(body: Record<string, unknown>) {
  return hasOnlyKeys(body, ["action", "consentVersion", "consentedAt", "installationId", "language", "platform", "secret", "token"])
    && body.action === "register"
    && typeof body.installationId === "string"
    && uuidPattern.test(body.installationId)
    && typeof body.secret === "string"
    && secretPattern.test(body.secret)
    && typeof body.token === "string"
    && tokenPattern.test(body.token)
    && (body.platform === "ios" || body.platform === "android")
    && typeof body.language === "string"
    && languages.has(body.language)
    && body.consentVersion === 1
    && typeof body.consentedAt === "string"
    && Number.isFinite(Date.parse(body.consentedAt))
    && Date.parse(body.consentedAt) <= Date.now();
}

function hasOnlyKeys(body: Record<string, unknown>, expected: string[]) {
  const keys = Object.keys(body).sort();
  const allowed = [...expected].sort();
  return keys.length === allowed.length && keys.every((key, index) => key === allowed[index]);
}

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value = await request.json();
    return value && typeof value === "object" && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

function json(body: Record<string, unknown>, status: number) {
  return new Response(JSON.stringify(body), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    status,
  });
}
