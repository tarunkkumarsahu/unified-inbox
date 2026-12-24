# Unified Inbox

A unified communication workspace for bringing messages and contacts from multiple services into one interface.

> **Current status:** UI prototype. All conversations and accounts shown in the app are sample data. No external accounts are connected and no messages are sent to real services.

## Product direction

- Unified inbox for multiple Gmail accounts, Outlook, WhatsApp, and Telegram
- Contact directory with linked identities across services
- Conversation timeline and cross-account search
- AI summaries, priority detection, reply drafting, and follow-up extraction
- Human approval for sensitive actions such as sending messages

## Current prototype

The first UI milestone includes:

- Responsive dark dashboard
- Account filters for two Gmail inboxes, WhatsApp, Telegram, and Outlook
- Inbox, unread, starred, and archived views
- Search across sample contacts and message previews
- Conversation selection and contact details
- Local-only demo composer and star/archive interactions

## Stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Lucide icons
- Planned: Supabase/PostgreSQL, n8n, provider APIs, and an AI service

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Security principles

- Never commit API keys, OAuth tokens, passwords, or real message/contact data.
- Keep secrets in local environment variables such as `.env.local`.
- The repository ignores `.env*` files through `.gitignore`.
- Use provider-supported OAuth/API access and request only the scopes needed.
- Keep provider credentials server-side; do not expose tokens in browser code.
- Verify platform permissions and limitations before enabling synchronization or sending.

## Planned milestones

1. UI prototype and interaction states
2. Authentication and database schema
3. Gmail and Outlook read/sync integrations
4. Telegram and supported WhatsApp integration
5. Unified contact identity and conversation search
6. AI assistance, approvals, observability, and deployment
