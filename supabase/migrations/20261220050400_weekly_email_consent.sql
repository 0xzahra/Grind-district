-- Explicit weekly email consent only. No backfill from Google, message alerts, or player records.
-- The contact is resolved privately by the server; this table has no email column.
create table public.weekly_email_preferences (
  privy_user_id text primary key
    references public.players (privy_user_id) on delete cascade
    check (privy_user_id ~ '^did:privy:[a-zA-Z0-9_-]{1,150}$'),
  contact_binding text not null check (contact_binding ~ '^[0-9a-f]{64}$'),
  unsubscribe_id uuid not null unique,
  consent_version text not null check (consent_version ~ '^city-weekly-v[0-9]{1,6}$'),
  consented_at timestamptz not null,
  revoked_at timestamptz
);
comment on table public.weekly_email_preferences is
  'Server-only opt-in with versioned wording and an 18+ self-attestation. No raw email, no Google subject, no date of birth.';

alter table public.weekly_email_preferences enable row level security;
revoke all on table public.weekly_email_preferences from public, anon, authenticated, service_role;
grant select, insert, update on table public.weekly_email_preferences to service_role;
