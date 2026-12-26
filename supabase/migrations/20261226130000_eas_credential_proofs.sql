-- Duplicate-proof prevention for the privacy-preserving EAS course proof.
-- PREPARED ONLY on branch eas-mainnet-prep. NOT applied to any database (production or preview).
-- Stores no name, email, username, wallet-linked identity or raw certificate ID: only the deterministic dedupe key,
-- the salted credential commitment, the public courseId, issuedAt, chain, status and attestation UID.
-- PRIMARY KEY (proof_key) makes INSERT ... ON CONFLICT (proof_key) DO NOTHING an atomic claim, so concurrent
-- requests for the same credential commitment cannot both reserve it.
create table if not exists public.eas_credential_proofs (
  proof_key text primary key check (proof_key ~ '^0x[0-9a-f]{64}$'),
  chain_id bigint not null check (chain_id in (8453, 84532)),
  schema_uid text not null check (schema_uid = '0xdb007b484dd5d64d0e12d1d1ad9b200517eead6d4c87c509f2ceb5e65a8aef33'),
  credential_hash text not null check (credential_hash ~ '^0x[0-9a-f]{64}$'),
  course_id text not null check (course_id ~ '^section-[a-z0-9-]+$'),
  issued_at bigint not null check (issued_at > 0),
  status text not null default 'reserved' check (status in ('reserved', 'issued')),
  attestation_uid text check (attestation_uid is null or attestation_uid ~ '^0x[0-9a-f]{64}$'),
  reserved_at timestamptz not null default now(),
  issued_recorded_at timestamptz,
  unique (chain_id, schema_uid, credential_hash)
);
-- Service role only: RLS on, no policies, so clients can neither read nor write.
alter table public.eas_credential_proofs enable row level security;
revoke all on table public.eas_credential_proofs from anon, authenticated;
