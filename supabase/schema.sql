-- Unified Inbox initial data model
-- Reference schema only. Review and run as a Supabase migration after selecting
-- a dedicated Supabase project. Do not store provider access/refresh tokens here.

create table if not exists public.connected_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('gmail', 'outlook', 'whatsapp_cloud', 'telegram_tdlib')),
  account_label text not null,
  external_account_id text not null,
  account_address text,
  connection_status text not null default 'pending'
    check (connection_status in ('pending', 'connected', 'reauthorization_required', 'disconnected', 'error')),
  granted_scopes text[] not null default '{}',
  credential_ref text,
  last_synced_at timestamptz,
  sync_cursor jsonb not null default '{}'::jsonb,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, provider, external_account_id),
  unique (user_id, id)
);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  primary_email text,
  primary_phone text,
  avatar_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, id)
);

create table if not exists public.contact_identities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid not null,
  connected_account_id uuid not null,
  provider text not null check (provider in ('gmail', 'outlook', 'whatsapp_cloud', 'telegram_tdlib')),
  external_contact_id text not null,
  display_name text,
  address text,
  created_at timestamptz not null default now(),
  unique (user_id, connected_account_id, external_contact_id),
  foreign key (user_id, contact_id)
    references public.contacts(user_id, id) on delete cascade,
  foreign key (user_id, connected_account_id)
    references public.connected_accounts(user_id, id) on delete cascade
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  connected_account_id uuid not null,
  provider text not null check (provider in ('gmail', 'outlook', 'whatsapp_cloud', 'telegram_tdlib')),
  external_conversation_id text not null,
  conversation_type text not null
    check (conversation_type in ('email_thread', 'direct', 'group', 'channel')),
  title text,
  subject text,
  snippet text,
  last_message_at timestamptz,
  unread_count integer not null default 0 check (unread_count >= 0),
  is_starred boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, connected_account_id, external_conversation_id),
  unique (user_id, id),
  foreign key (user_id, connected_account_id)
    references public.connected_accounts(user_id, id) on delete cascade
);

create table if not exists public.conversation_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null,
  contact_id uuid not null,
  participant_role text not null default 'participant'
    check (participant_role in ('sender', 'recipient', 'participant')),
  created_at timestamptz not null default now(),
  unique (conversation_id, contact_id),
  foreign key (user_id, conversation_id)
    references public.conversations(user_id, id) on delete cascade,
  foreign key (user_id, contact_id)
    references public.contacts(user_id, id) on delete cascade
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null,
  external_message_id text not null,
  sender_contact_id uuid,
  direction text not null check (direction in ('inbound', 'outbound', 'system')),
  subject text,
  body_text text,
  body_preview text,
  source_created_at timestamptz,
  received_at timestamptz,
  sent_at timestamptz,
  is_read boolean not null default false,
  read_at timestamptz,
  provider_status text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (conversation_id, external_message_id),
  unique (user_id, id),
  foreign key (user_id, conversation_id)
    references public.conversations(user_id, id) on delete cascade,
  foreign key (user_id, sender_contact_id)
    references public.contacts(user_id, id) on delete set null (sender_contact_id)
);

create table if not exists public.message_attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  message_id uuid not null,
  provider_attachment_id text,
  file_name text not null,
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  storage_path text,
  created_at timestamptz not null default now(),
  foreign key (user_id, message_id)
    references public.messages(user_id, id) on delete cascade
);

-- Every exposed table is protected by owner-scoped Row Level Security.
alter table public.connected_accounts enable row level security;
alter table public.contacts enable row level security;
alter table public.contact_identities enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_contacts enable row level security;
alter table public.messages enable row level security;
alter table public.message_attachments enable row level security;

create policy "Users manage their own connected accounts"
  on public.connected_accounts for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own contacts"
  on public.contacts for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own contact identities"
  on public.contact_identities for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own conversations"
  on public.conversations for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own conversation contacts"
  on public.conversation_contacts for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own messages"
  on public.messages for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users manage their own message attachments"
  on public.message_attachments for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Indexes for common inbox and search access patterns.
create index if not exists connected_accounts_user_provider_idx
  on public.connected_accounts(user_id, provider);
create index if not exists contacts_user_name_idx
  on public.contacts(user_id, display_name);
create index if not exists contact_identities_contact_idx
  on public.contact_identities(user_id, contact_id);
create index if not exists conversations_inbox_idx
  on public.conversations(user_id, is_archived, last_message_at desc);
create index if not exists conversations_account_idx
  on public.conversations(user_id, connected_account_id, last_message_at desc);
create index if not exists conversation_contacts_contact_idx
  on public.conversation_contacts(user_id, contact_id);
create index if not exists conversation_contacts_conversation_idx
  on public.conversation_contacts(user_id, conversation_id);
create index if not exists messages_conversation_time_idx
  on public.messages(user_id, conversation_id, source_created_at);
create index if not exists messages_sender_contact_idx
  on public.messages(user_id, sender_contact_id);
create index if not exists message_attachments_message_idx
  on public.message_attachments(user_id, message_id);

-- Notes:
-- 1. OAuth tokens and provider secrets must be stored in a dedicated encrypted
--    credential store / Supabase Vault, never in these ordinary tables.
-- 2. Contact linking is explicit; do not auto-merge people based only on names.
-- 3. Do not store provider message bodies until retention, sync scope, and
--    account permissions have been confirmed by the user.
