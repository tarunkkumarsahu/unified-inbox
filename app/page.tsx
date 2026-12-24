"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import {
  Archive,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  FileText,
  Filter,
  Inbox,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";

type Platform = "Gmail" | "WhatsApp" | "Telegram" | "Outlook";
type View = "Inbox" | "Unread" | "Starred" | "Archived";

type ChatMessage = {
  id: string;
  sender: "contact" | "me";
  text: string;
  time: string;
};

type Conversation = {
  id: string;
  name: string;
  initials: string;
  avatar: string;
  platform: Platform;
  account: string;
  address: string;
  preview: string;
  subject?: string;
  time: string;
  unread: number;
  starred: boolean;
  archived: boolean;
  messages: ChatMessage[];
};

type ConnectedAccount = {
  id: string;
  name: string;
  platform: Platform;
  connectionStatus: string;
};

type AccountRecord = {
  id: string;
  provider: string;
  account_label: string;
  account_address: string | null;
  connection_status: string;
};

type ContactRecord = {
  id: string;
  display_name: string;
  primary_email: string | null;
  primary_phone: string | null;
};

type ConversationRecord = {
  id: string;
  connected_account_id: string;
  provider: string;
  title: string | null;
  subject: string | null;
  snippet: string | null;
  last_message_at: string | null;
  unread_count: number;
  is_starred: boolean;
  is_archived: boolean;
};

type ConversationContactRecord = {
  conversation_id: string;
  contact_id: string;
  participant_role: string;
};

type MessageRecord = {
  id: string;
  conversation_id: string;
  direction: "inbound" | "outbound" | "system";
  body_text: string | null;
  body_preview: string | null;
  source_created_at: string | null;
  received_at: string | null;
  sent_at: string | null;
};

const avatarClasses = [
  "avatar-orange",
  "avatar-violet",
  "avatar-sky",
  "avatar-green",
  "avatar-pink",
  "avatar-blue",
];

function platformFromProvider(provider: string): Platform {
  if (provider === "whatsapp_cloud") return "WhatsApp";
  if (provider === "telegram_tdlib") return "Telegram";
  if (provider === "outlook") return "Outlook";
  return "Gmail";
}

function initialsForName(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  return name.trim().slice(0, 2).toUpperCase() || "??";
}

function formatMessageTime(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  return isYesterday
    ? "Yesterday"
    : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function messageTimestamp(message: MessageRecord) {
  const value = message.source_created_at ?? message.received_at ?? message.sent_at;
  return value ? new Date(value).getTime() : 0;
}

function PlatformIcon({ platform, size = 15 }: { platform: Platform; size?: number }) {
  const className =
    platform === "Gmail" ? "platform-gmail" :
    platform === "WhatsApp" ? "platform-whatsapp" :
    platform === "Telegram" ? "platform-telegram" : "platform-outlook";

  const icon =
    platform === "Gmail" ? <Mail size={size} /> :
    platform === "WhatsApp" ? <MessageCircle size={size} /> :
    platform === "Telegram" ? <Send size={size} /> : <ArrowUpRight size={size} />;

  return <span className={"platform-icon " + className}>{icon}</span>;
}

function Avatar({ conversation, large = false }: { conversation: Conversation; large?: boolean }) {
  return (
    <div className={"avatar " + conversation.avatar + (large ? " avatar-large" : "")}>
      {conversation.initials}
      {conversation.online && <span className="online-dot" />}
    </div>
  );
}

export default function Home() {
  const supabase = useMemo(() => createSupabaseClient(), []);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>("Inbox");
  const [activeAccount, setActiveAccount] = useState("All accounts");
  const [query, setQuery] = useState("");
  const [showContactPanel, setShowContactPanel] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [userLabel, setUserLabel] = useState("Your workspace");

  const reloadInbox = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!authData.user) throw new Error("Your session has expired. Please sign in again.");
      setUserLabel(authData.user.email ?? "Signed in");

      const [accountsResult, conversationsResult, contactsResult, linksResult, messagesResult] =
        await Promise.all([
          supabase
            .from("connected_accounts")
            .select("id, provider, account_label, account_address, connection_status")
            .order("created_at", { ascending: true }),
          supabase
            .from("conversations")
            .select("id, connected_account_id, provider, title, subject, snippet, last_message_at, unread_count, is_starred, is_archived")
            .order("last_message_at", { ascending: false, nullsFirst: false }),
          supabase
            .from("contacts")
            .select("id, display_name, primary_email, primary_phone")
            .limit(1000),
          supabase
            .from("conversation_contacts")
            .select("conversation_id, contact_id, participant_role")
            .limit(2000),
          supabase
            .from("messages")
            .select("id, conversation_id, direction, body_text, body_preview, source_created_at, received_at, sent_at")
            .order("source_created_at", { ascending: false, nullsFirst: false })
            .limit(500),
        ]);

      const failedQuery = [
        accountsResult.error,
        conversationsResult.error,
        contactsResult.error,
        linksResult.error,
        messagesResult.error,
      ].find(Boolean);

      if (failedQuery) throw failedQuery;

      const accountRows = (accountsResult.data ?? []) as AccountRecord[];
      const conversationRows = (conversationsResult.data ?? []) as ConversationRecord[];
      const contactRows = (contactsResult.data ?? []) as ContactRecord[];
      const contactLinks = (linksResult.data ?? []) as ConversationContactRecord[];
      const messageRows = (messagesResult.data ?? []) as MessageRecord[];

      const accountById = new Map(accountRows.map((account) => [account.id, account]));
      const contactById = new Map(contactRows.map((contact) => [contact.id, contact]));
      const linksByConversation = new Map<string, ConversationContactRecord[]>();
      const messagesByConversation = new Map<string, MessageRecord[]>();

      for (const link of contactLinks) {
        const current = linksByConversation.get(link.conversation_id) ?? [];
        current.push(link);
        linksByConversation.set(link.conversation_id, current);
      }

      for (const message of messageRows) {
        const current = messagesByConversation.get(message.conversation_id) ?? [];
        current.push(message);
        messagesByConversation.set(message.conversation_id, current);
      }

      for (const messages of messagesByConversation.values()) {
        messages.sort((first, second) => messageTimestamp(first) - messageTimestamp(second));
      }

      setConnectedAccounts(
        accountRows.map((account) => ({
          id: account.id,
          name: account.account_label,
          platform: platformFromProvider(account.provider),
          connectionStatus: account.connection_status,
        }))
      );

      const mappedConversations = conversationRows.map((conversation, index) => {
        const account = accountById.get(conversation.connected_account_id);
        const conversationLinks = linksByConversation.get(conversation.id) ?? [];
        const preferredLink =
          conversationLinks.find((link) => link.participant_role === "sender") ??
          conversationLinks[0];
        const contact = preferredLink ? contactById.get(preferredLink.contact_id) : undefined;
        const messages = messagesByConversation.get(conversation.id) ?? [];
        const latestMessage = messages[messages.length - 1];
        const name =
          contact?.display_name?.trim() ||
          conversation.title?.trim() ||
          conversation.subject?.trim() ||
          "Unknown conversation";
        const address =
          contact?.primary_email ||
          contact?.primary_phone ||
          account?.account_address ||
          "No contact address";
        const latestTime =
          conversation.last_message_at ??
          latestMessage?.source_created_at ??
          latestMessage?.received_at ??
          latestMessage?.sent_at;

        return {
          id: conversation.id,
          name,
          initials: initialsForName(name),
          avatar: avatarClasses[index % avatarClasses.length],
          platform: platformFromProvider(conversation.provider),
          account: account?.account_label ?? platformFromProvider(conversation.provider),
          address,
          preview:
            conversation.snippet ||
            latestMessage?.body_preview ||
            latestMessage?.body_text ||
            "No message preview available",
          subject: conversation.subject ?? undefined,
          time: formatMessageTime(latestTime),
          unread: conversation.unread_count,
          starred: conversation.is_starred,
          archived: conversation.is_archived,
          messages: messages.map((message) => ({
            id: message.id,
            sender: message.direction === "outbound" ? "me" : "contact",
            text: message.body_text || message.body_preview || "Message content unavailable",
            time: formatMessageTime(
              message.source_created_at ?? message.received_at ?? message.sent_at
            ),
          })),
        } satisfies Conversation;
      });

      setConversations(mappedConversations);
      setSelectedId((current) =>
        current && mappedConversations.some((conversation) => conversation.id === current)
          ? current
          : mappedConversations[0]?.id ?? null
      );
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Unable to load your workspace data."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void reloadInbox();

    const channel = supabase
      .channel("unified-inbox-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "connected_accounts" }, () => {
        void reloadInbox();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "contacts" }, () => {
        void reloadInbox();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "conversation_contacts" }, () => {
        void reloadInbox();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations" }, () => {
        void reloadInbox();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
        void reloadInbox();
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [reloadInbox, supabase]);

  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      const accountMatch =
        activeAccount === "All accounts" || conversation.account === activeAccount;
      const viewMatch =
        activeView === "Unread" ? conversation.unread > 0 :
        activeView === "Starred" ? conversation.starred :
        activeView === "Archived" ? conversation.archived :
        !conversation.archived;
      const searchText = [
        conversation.name,
        conversation.address,
        conversation.preview,
        conversation.subject ?? "",
        conversation.platform,
      ].join(" ").toLowerCase();
      return accountMatch && viewMatch && searchText.includes(query.toLowerCase());
    });
  }, [activeAccount, activeView, conversations, query]);

  const selectedConversation =
    filteredConversations.find((conversation) => conversation.id === selectedId) ??
    filteredConversations[0] ??
    null;

  const unreadTotal = conversations.reduce((total, conversation) => total + conversation.unread, 0);

  function selectConversation(id: string) {
    setSelectedId(id);
    const conversation = conversations.find((item) => item.id === id);
    if (!conversation || conversation.unread === 0) return;

    setConversations((current) =>
      current.map((item) => item.id === id ? { ...item, unread: 0 } : item)
    );

    const readAt = new Date().toISOString();
    void Promise.all([
      supabase.from("conversations").update({ unread_count: 0 }).eq("id", id),
      supabase
        .from("messages")
        .update({ is_read: true, read_at: readAt })
        .eq("conversation_id", id)
        .eq("is_read", false),
    ]).then(([conversationResult, messagesResult]) => {
      const error = conversationResult.error ?? messagesResult.error;
      if (error) setLoadError("Could not mark this conversation as read. " + error.message);
    });
  }

  async function toggleStar(id: string) {
    const conversation = conversations.find((item) => item.id === id);
    if (!conversation) return;
    const nextValue = !conversation.starred;

    setConversations((current) =>
      current.map((item) => item.id === id ? { ...item, starred: nextValue } : item)
    );

    const { error } = await supabase
      .from("conversations")
      .update({ is_starred: nextValue })
      .eq("id", id);

    if (error) {
      setLoadError("Could not update the starred state. " + error.message);
      void reloadInbox();
    }
  }

  async function archiveSelected() {
    if (!selectedConversation) return;
    const id = selectedConversation.id;
    const nextValue = !selectedConversation.archived;

    setConversations((current) =>
      current.map((item) => item.id === id ? { ...item, archived: nextValue } : item)
    );
    setActiveView("Inbox");

    const { error } = await supabase
      .from("conversations")
      .update({ is_archived: nextValue })
      .eq("id", id);

    if (error) {
      setLoadError("Could not update the archive state. " + error.message);
      void reloadInbox();
    }
  }

  async function markAllRead() {
    const unreadIds = conversations
      .filter((conversation) => conversation.unread > 0)
      .map((conversation) => conversation.id);
    if (unreadIds.length === 0) return;

    setConversations((current) =>
      current.map((conversation) => ({ ...conversation, unread: 0 }))
    );

    const readAt = new Date().toISOString();
    const [conversationResult, messagesResult] = await Promise.all([
      supabase.from("conversations").update({ unread_count: 0 }).in("id", unreadIds),
      supabase
        .from("messages")
        .update({ is_read: true, read_at: readAt })
        .in("conversation_id", unreadIds)
        .eq("is_read", false),
    ]);
    const error = conversationResult.error ?? messagesResult.error;

    if (error) {
      setLoadError("Could not mark all conversations as read. " + error.message);
      void reloadInbox();
    }
  }

  const navItems: { label: View; icon: typeof Inbox; count?: number }[] = [
    { label: "Inbox", icon: Inbox },
    { label: "Unread", icon: Mail, count: unreadTotal },
    { label: "Starred", icon: Star },
    { label: "Archived", icon: Archive },
  ];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><LayersIcon /></div>
          <div>
            <div className="brand-name">unified<span>.</span></div>
            <div className="brand-caption">COMMUNICATION HUB</div>
          </div>
        </div>

        <button className="compose-button" disabled title="Connect an account to start a new conversation">
          <Plus size={17} />
          <span>New message</span>
          <span className="compose-shortcut">N</span>
        </button>

        <div className="sidebar-section">
          <div className="section-label">WORKSPACE</div>
          <nav className="nav-list" aria-label="Message folders">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  className={"nav-item " + (activeView === item.label ? "nav-item-active" : "")}
                  onClick={() => setActiveView(item.label)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                  {item.count ? <span className="nav-count">{item.count}</span> : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-section accounts-section">
          <div className="section-heading">
            <div className="section-label">CONNECTED ACCOUNTS</div>
            <button className="icon-button tiny" aria-label="Add account" title="Account connections coming later">
              <Plus size={15} />
            </button>
          </div>
          <button
            className={"account-row " + (activeAccount === "All accounts" ? "account-row-active" : "")}
            onClick={() => setActiveAccount("All accounts")}
          >
            <span className="account-all"><LayersIcon /></span>
            <span className="account-copy"><strong>All accounts</strong><small>Every inbox in one place</small></span>
            <span className="account-total">{connectedAccounts.length}</span>
          </button>
          {connectedAccounts.map((account) => (
            <button
              key={account.id}
              className={"account-row " + (activeAccount === account.name ? "account-row-active" : "")}
              onClick={() => setActiveAccount(account.name)}
            >
              <PlatformIcon platform={account.platform} size={16} />
              <span className="account-copy"><strong>{account.name}</strong><small>{account.platform}</small></span>
              <span className="connection-dot" title={account.connectionStatus} />
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sync-card">
            <div className="sync-icon"><ShieldCheck size={16} /></div>
            <div><strong>Private by design</strong><span>Your records stay protected by account-level access rules</span></div>
          </div>
          <button className="nav-item"><Settings2 size={17} /><span>Settings</span></button>
          <button className="nav-item"><CircleHelp size={17} /><span>Help & feedback</span></button>
          <div className="user-profile">
            <div className="user-avatar">TS</div>
            <div className="user-copy"><strong>Your workspace</strong><small>{userLabel}</small></div>
            <MoreHorizontal size={18} className="muted-icon" />
          </div>
        </div>
      </aside>

      <section className="inbox-column">
        <header className="inbox-header">
          <div className="inbox-title-row">
            <div>
              <div className="eyebrow">YOUR COMMUNICATIONS</div>
              <h1>{activeView}</h1>
              <p>Everything important, in one place.</p>
            </div>
            <button className="icon-button notification-button" aria-label="Notifications">
              <Bell size={18} /><span />
            </button>
          </div>

          <label className="search-box">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search people or messages"
            />
            {query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={15} /></button>}
            {!query && <kbd>⌘ K</kbd>}
          </label>

          <div className="list-toolbar">
            <div className="filter-tabs">
              <button className={activeAccount === "All accounts" ? "filter-tab active" : "filter-tab"} onClick={() => setActiveAccount("All accounts")}>All</button>
              <button className={activeView === "Unread" ? "filter-tab active" : "filter-tab"} onClick={() => setActiveView("Unread")}>Unread</button>
            </div>
            <button className="sort-button" title="Filters"><Filter size={14} /><span>Filter</span><ChevronDown size={13} /></button>
          </div>
        </header>

        <div className="conversation-list">
          <div className="list-summary">
            <span>{filteredConversations.length} conversations</span>
            <button className="text-action" onClick={markAllRead} disabled={unreadTotal === 0}><CheckCheck size={14} /> Mark all read</button>
          </div>

          {loading ? (
            <div className="empty-list"><strong>Loading your inbox…</strong><span>Fetching your private workspace data.</span></div>
          ) : filteredConversations.length === 0 ? (
            <div className="empty-list">
              <div className="empty-icon"><Search size={20} /></div>
              <strong>{conversations.length === 0 ? "No conversations synced yet" : "No conversations found"}</strong>
              <span>{conversations.length === 0 ? "Connect an account to bring your conversations into one place." : "Try another search or account filter."}</span>
            </div>
          ) : filteredConversations.map((conversation) => (
            <button
              key={conversation.id}
              className={"conversation-row " + (selectedConversation?.id === conversation.id ? "conversation-selected" : "")}
              onClick={() => selectConversation(conversation.id)}
            >
              <Avatar conversation={conversation} />
              <div className="conversation-content">
                <div className="conversation-topline">
                  <strong>{conversation.name}</strong>
                  <time>{conversation.time}</time>
                </div>
                <div className="conversation-channel">
                  <PlatformIcon platform={conversation.platform} size={12} />
                  <span>{conversation.account}</span>
                </div>
                {conversation.subject && <div className="conversation-subject">{conversation.subject}</div>}
                <div className="conversation-preview">{conversation.preview}</div>
                <div className="conversation-bottomline">
                  {conversation.starred ? <Star size={12} className="star-filled" /> : <span />}
                  {conversation.unread > 0 && <span className="unread-pill">{conversation.unread} new</span>}
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="list-footer"><span className="footer-live-dot" /> {connectedAccounts.length} connected accounts · Live workspace data</div>
      </section>

      <section className="message-column">
        {selectedConversation ? (
          <>
            <header className="message-header">
              <div className="message-person">
                <Avatar conversation={selectedConversation} />
                <div className="message-person-copy">
                  <strong>{selectedConversation.name}</strong>
                  <span><PlatformIcon platform={selectedConversation.platform} size={12} /> {selectedConversation.platform} <i /> {selectedConversation.account}</span>
                </div>
              </div>
              <div className="message-actions">
                <button className="icon-button" onClick={() => void toggleStar(selectedConversation.id)} aria-label="Toggle star" title="Star conversation">
                  <Star size={17} className={selectedConversation.starred ? "star-filled" : ""} />
                </button>
                <button className="icon-button" onClick={archiveSelected} aria-label="Archive conversation" title="Archive conversation">
                  <Archive size={17} />
                </button>
                <button className="icon-button" onClick={() => setShowContactPanel((value) => !value)} aria-label="Toggle contact details" title="Contact details">
                  <Users size={17} />
                </button>
                <button className="icon-button" aria-label="More conversation options"><MoreHorizontal size={18} /></button>
              </div>
            </header>

            {loadError && (
              <div className="demo-banner">
                <CircleHelp size={15} />
                <span>{loadError}</span>
              </div>
            )}
            {!loadError && !loading && connectedAccounts.length === 0 && (
              <div className="demo-banner">
                <Sparkles size={15} />
                <span><strong>Workspace ready</strong> — the dashboard is connected to Supabase. Connect an account to start syncing conversations.</span>
              </div>
            )}

            <div className="message-subject">
              {selectedConversation.subject ? (
                <><span>SUBJECT</span><strong>{selectedConversation.subject}</strong></>
              ) : (
                <><span>CONVERSATION</span><strong>Direct message</strong></>
              )}
            </div>

            <div className="chat-scroll">
              <div className="date-divider"><span>Today</span></div>
              <div className="messages-stack">
                {selectedConversation.messages.map((message) => (
                  <div key={message.id} className={"message-line " + (message.sender === "me" ? "message-line-outgoing" : "")}>
                    {message.sender === "contact" && <Avatar conversation={selectedConversation} />}
                    <div className="message-bubble-wrap">
                      <div className={"message-bubble " + (message.sender === "me" ? "message-outgoing" : "message-incoming")}>{message.text}</div>
                      <div className={"message-meta " + (message.sender === "me" ? "message-meta-outgoing" : "")}>
                        <time>{message.time}</time>
                        {message.sender === "me" && <CheckCheck size={13} />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="composer-area">
              <form className="composer" onSubmit={(event) => event.preventDefault()}>
                <textarea
                  disabled
                  placeholder="Connect a messaging account to enable replies."
                  rows={2}
                  aria-label="Replies are not enabled yet"
                />
                <div className="composer-tools">
                  <div className="composer-left-tools">
                    <button type="button" className="icon-button" aria-label="Attach file" title="Attachments will be added later"><Paperclip size={17} /></button>
                    <button type="button" className="icon-button" aria-label="Emoji" title="Emoji"><Smile size={17} /></button>
                    <button type="button" className="ai-reply-button" title="AI replies coming later"><Sparkles size={14} /> AI draft</button>
                  </div>
                  <button type="submit" className="send-button" disabled title="Outbound messaging will be enabled after provider integration">
                    Reply unavailable <Send size={14} />
                  </button>
                </div>
              </form>
              <div className="composer-hint">Messages are read from your workspace. Sending will be enabled after provider integrations are connected.</div>
            </div>
          </>
        ) : (
          <div className="empty-chat">
            <div className="empty-icon"><MessageCircle size={24} /></div>
            <strong>{loading ? "Loading your inbox" : "No conversations yet"}</strong>
            <span>{loading ? "Checking your signed-in workspace." : "Connect an account to see messages and contacts here."}</span>
          </div>
        )}
      </section>

      {showContactPanel && selectedConversation && (
        <aside className="contact-panel">
          <div className="contact-panel-header">
            <span>CONTACT DETAILS</span>
            <button className="icon-button" onClick={() => setShowContactPanel(false)} aria-label="Close contact panel"><X size={16} /></button>
          </div>
          <div className="contact-profile">
            <Avatar conversation={selectedConversation} large />
            <h2>{selectedConversation.name}</h2>
            <p>{selectedConversation.address}</p>
            <span className="contact-source"><PlatformIcon platform={selectedConversation.platform} size={12} /> {selectedConversation.platform}</span>
          </div>

          <div className="contact-section">
            <div className="contact-section-title">CONTACT INFORMATION</div>
            <div className="detail-row"><span>Account</span><strong>{selectedConversation.account}</strong></div>
            <div className="detail-row"><span>Address</span><strong>{selectedConversation.address}</strong></div>
            <div className="detail-row"><span>Channel</span><strong>{selectedConversation.platform}</strong></div>
          </div>

          <div className="contact-section">
            <div className="contact-section-title">QUICK ACTIONS</div>
            <button className="quick-action" onClick={() => void toggleStar(selectedConversation.id)}><Star size={15} /> {selectedConversation.starred ? "Remove star" : "Add to starred"}</button>
            <button className="quick-action"><FileText size={15} /> Add a private note</button>
            <button className="quick-action"><CalendarDays size={15} /> Create follow-up</button>
          </div>

          <div className="contact-note">
            <div className="note-heading"><Sparkles size={14} /> AI CONTACT BRIEF</div>
            <p>AI-generated contact summaries will appear here once message integrations are connected.</p>
          </div>
        </aside>
      )}
    </main>
  );
}

function LayersIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m12 3 9 5-9 5-9-5 9-5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}
