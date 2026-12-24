# Unified Inbox

A unified communication workspace for bringing messages and contacts from multiple services into one interface.

> **Current status:** UI prototype + Supabase database foundation + authentication foundation. Dashboard conversations are sample data. Provider accounts are not connected and no messages are sent to real services.

## Implemented

- Responsive dark unified inbox dashboard
- Account filters for two Gmail inboxes, WhatsApp, Telegram, and Outlook
- Inbox, unread, starred, and archived views
- Search over sample contacts and message previews
- Conversation selection, local demo composer, and contact details
- Dedicated Supabase project in Mumbai region
- PostgreSQL schema for accounts, contacts, identities, conversations, participants, messages, and attachments
- Row Level Security enabled on every application table with owner-scoped policies
- Browser and server Supabase client helpers
- Email/password signup and sign-in foundation
- Email confirmation callback and Next.js 16 session-refresh proxy

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS and Lucide icons
- Supabase Auth and PostgreSQL
- Planned: provider adapters, n8n workflows, AI assistance, and synchronization workers

## Run locally

Create a local `.env.local` file in the project root (never commit it):

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Then run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Security principles

- All application tables have Row Level Security enabled.
- User-owned records are scoped with `auth.uid()`.
- Never commit API keys, OAuth tokens, passwords, or real message/contact data.
- Keep provider access and refresh tokens in a dedicated encrypted credential store, not ordinary application tables.
- Keep Supabase secret keys server-side; the browser uses only the publishable key.
- Use provider-supported OAuth/API access and request only required scopes.
- Do not auto-merge contacts based only on matching names.

## Provider limitations

The unified interface does not imply identical capabilities across providers. History, contacts, webhooks, and sending depend on each provider's official APIs and account type. WhatsApp personal-account history is not available through the WhatsApp Business Cloud API; Telegram personal-account access requires a client integration such as TDLib rather than a normal bot.

## Planned milestones

1. Complete and verify authentication
2. Connect Gmail and Outlook with consented OAuth scopes
3. Implement provider sync and Telegram client adapter
4. Add supported WhatsApp Business integration
5. Build explicit contact identity linking and unified conversation search
6. Add AI summaries, reply drafting, follow-ups, and human approvals
7. Test access isolation, retention, recovery, and deployment
