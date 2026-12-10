create extension if not exists pgcrypto with schema extensions;

create table if not exists private.general_push_subscriptions (
  installation_id uuid primary key,
  installation_secret_hash bytea not null,
  expo_push_token text not null unique,
  platform text not null check (platform in ('ios', 'android')),
  language text not null check (language in ('es', 'en', 'fr', 'pt')),
  consent_version integer not null check (consent_version = 1),
  consented_at timestamptz not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  constraint general_push_token_format check (expo_push_token ~ '^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]+\]$')
);

alter table private.general_push_subscriptions enable row level security;
revoke all on private.general_push_subscriptions from public, anon, authenticated;

create or replace function public.register_general_push_subscription(
  p_installation_id uuid,
  p_secret text,
  p_expo_push_token text,
  p_platform text,
  p_language text,
  p_consent_version integer,
  p_consented_at timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  secret_hash bytea;
  existing_hash bytea;
begin
  if p_installation_id is null
    or p_secret is null
    or p_secret !~ '^[A-Fa-f0-9]{64}$'
    or p_expo_push_token !~ '^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]+\]$'
    or p_platform not in ('ios', 'android')
    or p_language not in ('es', 'en', 'fr', 'pt')
    or p_consent_version <> 1
    or p_consented_at is null
    or p_consented_at > now() then
    raise exception using errcode = '22023', message = 'invalid_general_push_subscription';
  end if;

  secret_hash := extensions.digest(pg_catalog.convert_to(p_secret, 'UTF8'), 'sha256');
  select subscription.installation_secret_hash into existing_hash
  from private.general_push_subscriptions subscription
  where subscription.installation_id = p_installation_id;
  if found and existing_hash <> secret_hash then
    raise exception using errcode = '28000', message = 'invalid_installation_credential';
  end if;

  delete from private.general_push_subscriptions subscription
  where subscription.expo_push_token = p_expo_push_token
    and subscription.installation_id <> p_installation_id;

  insert into private.general_push_subscriptions (
    installation_id, installation_secret_hash, expo_push_token, platform,
    language, consent_version, consented_at, last_seen_at
  ) values (
    p_installation_id, secret_hash, p_expo_push_token, p_platform,
    p_language, p_consent_version, p_consented_at, now()
  )
  on conflict (installation_id) do update set
    expo_push_token = excluded.expo_push_token,
    platform = excluded.platform,
    language = excluded.language,
    consent_version = excluded.consent_version,
    consented_at = excluded.consented_at,
    last_seen_at = now();
  return true;
end;
$$;

create or replace function public.revoke_general_push_subscription(
  p_installation_id uuid,
  p_secret text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_installation_id is null or p_secret is null or p_secret !~ '^[A-Fa-f0-9]{64}$' then
    raise exception using errcode = '22023', message = 'invalid_general_push_subscription';
  end if;

  delete from private.general_push_subscriptions subscription
  where subscription.installation_id = p_installation_id
    and subscription.installation_secret_hash = extensions.digest(pg_catalog.convert_to(p_secret, 'UTF8'), 'sha256');
  return true;
end;
$$;

revoke all on function public.register_general_push_subscription(uuid, text, text, text, text, integer, timestamptz) from public, anon, authenticated;
revoke all on function public.revoke_general_push_subscription(uuid, text) from public, anon, authenticated;
grant execute on function public.register_general_push_subscription(uuid, text, text, text, text, integer, timestamptz) to service_role;
grant execute on function public.revoke_general_push_subscription(uuid, text) to service_role;

create or replace function private.purge_stale_general_push_subscriptions()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  removed_count integer;
begin
  delete from private.general_push_subscriptions
  where last_seen_at < now() - interval '180 days';
  get diagnostics removed_count = row_count;
  return removed_count;
end;
$$;

revoke all on function private.purge_stale_general_push_subscriptions() from public, anon, authenticated;
select cron.schedule(
  'purge-stale-general-push-subscriptions',
  '17 4 * * *',
  'select private.purge_stale_general_push_subscriptions();'
)
where not exists (select 1 from cron.job where jobname = 'purge-stale-general-push-subscriptions');
