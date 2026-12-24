# Unified Inbox — Data Model (V1)

## Purpose

This schema is the persistence foundation for a single-user-first communication hub that can later support multiple users safely. It separates provider accounts, people, provider-specific identities, conversations, messages, and attachments.

## Entities

| Table | Purpose |
|---|---|
| `connected_accounts` | Each authorized provider account, including the two separate Gmail accounts |
| `contacts` | A canonical person in the unified directory |
| `contact_identities` | A provider-specific identity linked to a canonical contact |
| `conversations` | A provider thread, direct chat, group, or channel |
| `conversation_contacts` | Contacts participating in a conversation |
| `messages` | Provider messages belonging to a conversation |
| `message_attachments` | Metadata and storage references for attachments |

## Key design choices

- A provider account is distinct from a provider type. Two Gmail accounts create two rows in `connected_accounts`.
- Every conversation belongs to exactly one connected account. This preserves the original source and avoids pretending provider threads are one native cross-platform thread.
- Cross-platform unification happens at the contact layer: multiple `contact_identities` can point to one canonical contact after explicit confirmation.
- Provider IDs are retained so updates, deduplication, and replies can map back to the source service.
- Provider-specific capabilities remain adapter-level concerns. The common schema does not imply every provider supports full history, contacts, attachments, or sending.
- Message bodies and attachment files should only be synced when permissions, retention, and storage behavior are understood.

## Security model

- Every public table has Row Level Security enabled.
- Policies restrict rows to the authenticated owner using `auth.uid()`.
- Composite foreign keys keep linked contacts, accounts, conversations, and messages within the same user's data boundary.
- OAuth access and refresh tokens are not stored in these tables. Store credentials in a dedicated encrypted secret store and keep only a non-secret reference here.
- Never expose a Supabase secret key in browser code or commit it to GitHub.
- Use the publishable key in browser code only with RLS enabled and tested.

## Not included yet

- Provider OAuth flows and webhook receivers
- Token encryption / Vault integration
- Sync workers, retry queues, and provider cursors
- Full-text search and vector search
- Contact merge UI and audit history
- Provider-specific sending and read receipts
- Attachment binary storage and malware scanning

## Apply status

This file is a reviewable schema draft, not yet applied to any Supabase project. A dedicated project must be selected before creating a migration and applying it.
