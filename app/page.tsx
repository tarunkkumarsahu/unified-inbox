"use client";

import { useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  Archive,
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  Clock3,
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
  id: number;
  sender: "contact" | "me";
  text: string;
  time: string;
  read?: boolean;
};

type Conversation = {
  id: number;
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
  online?: boolean;
  messages: ChatMessage[];
};

const accounts: { name: string; platform: Platform; description: string; color: string }[] = [
  { name: "Gmail · Personal", platform: "Gmail", description: "Personal inbox", color: "text-rose-400" },
  { name: "Gmail · College", platform: "Gmail", description: "College inbox", color: "text-rose-400" },
  { name: "WhatsApp", platform: "WhatsApp", description: "Personal account", color: "text-emerald-400" },
  { name: "Telegram", platform: "Telegram", description: "Personal account", color: "text-sky-400" },
  { name: "Outlook", platform: "Outlook", description: "Microsoft account", color: "text-blue-400" },
];

const initialConversations: Conversation[] = [
  {
    id: 1,
    name: "Rohit Sharma",
    initials: "RS",
    avatar: "avatar-orange",
    platform: "WhatsApp",
    account: "WhatsApp",
    address: "+91 98XXX XXXXX",
    preview: "I have the updated hardware list. Will share it shortly.",
    time: "10:42 AM",
    unread: 2,
    starred: true,
    archived: false,
    online: true,
    messages: [
      { id: 11, sender: "contact", text: "Bhai, hardware components ka update mil gaya.", time: "10:30 AM" },
      { id: 12, sender: "me", text: "Great! Cost aur availability bhi share kar dena.", time: "10:35 AM", read: true },
      { id: 13, sender: "contact", text: "I have the updated hardware list. Will share it shortly.", time: "10:42 AM" },
    ],
  },
  {
    id: 2,
    name: "Project Team",
    initials: "PT",
    avatar: "avatar-violet",
    platform: "Gmail",
    account: "Gmail · Personal",
    address: "project-team@example.com",
    subject: "Updated project timeline",
    preview: "Please find the updated project timeline attached.",
    time: "9:18 AM",
    unread: 1,
    starred: false,
    archived: false,
    messages: [
      { id: 21, sender: "contact", text: "Hi, please find the updated project timeline attached. Let us know if anything needs to change.", time: "9:18 AM" },
    ],
  },
  {
    id: 3,
    name: "Amit Kumar",
    initials: "AK",
    avatar: "avatar-sky",
    platform: "Telegram",
    account: "Telegram",
    address: "@amit_kumar",
    preview: "I have shared the document. Please check it.",
    time: "Yesterday",
    unread: 0,
    starred: false,
    archived: false,
    online: true,
    messages: [
      { id: 31, sender: "contact", text: "I have shared the document. Please check it when you get time.", time: "Yesterday" },
      { id: 32, sender: "me", text: "Sure, I'll review it today.", time: "Yesterday", read: true },
    ],
  },
  {
    id: 4,
    name: "College Office",
    initials: "CO",
    avatar: "avatar-green",
    platform: "Outlook",
    account: "Outlook",
    address: "office@example.com",
    subject: "Upcoming academic schedule",
    preview: "Please review the upcoming academic schedule.",
    time: "Yesterday",
    unread: 1,
    starred: false,
    archived: false,
    messages: [
      { id: 41, sender: "contact", text: "Please review the upcoming academic schedule and note the important dates.", time: "Yesterday" },
    ],
  },
  {
    id: 5,
    name: "Priya Verma",
    initials: "PV",
    avatar: "avatar-pink",
    platform: "Gmail",
    account: "Gmail · College",
    address: "priya.verma@example.com",
    subject: "DBMS notes",
    preview: "Thank you for sharing the notes!",
    time: "Mon",
    unread: 0,
    starred: false,
    archived: false,
    messages: [
      { id: 51, sender: "contact", text: "Thank you for sharing the DBMS notes!", time: "Monday" },
    ],
  },
  {
    id: 6,
    name: "Design Updates",
    initials: "DU",
    avatar: "avatar-blue",
    platform: "Gmail",
    account: "Gmail · Personal",
    address: "design@example.com",
    subject: "Dashboard references",
    preview: "A few references for the new dashboard.",
    time: "Sun",
    unread: 0,
    starred: false,
    archived: true,
    messages: [
      { id: 61, sender: "contact", text: "Sharing a few references for the new dashboard.", time: "Sunday" },
    ],
  },
];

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
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedId, setSelectedId] = useState<number | null>(1);
  const [activeView, setActiveView] = useState<View>("Inbox");
  const [activeAccount, setActiveAccount] = useState("All accounts");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const [showContactPanel, setShowContactPanel] = useState(true);
  const [showDemoNotice, setShowDemoNotice] = useState(true);

  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      const accountMatch = activeAccount === "All accounts" || conversation.account === activeAccount;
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

  function selectConversation(id: number) {
    setSelectedId(id);
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id ? { ...conversation, unread: 0 } : conversation
      )
    );
  }

  function toggleStar(id: number) {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id ? { ...conversation, starred: !conversation.starred } : conversation
      )
    );
  }

  function handleSend(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (!draft.trim() || !selectedConversation) return;

    const text = draft.trim();
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              preview: text,
              time: "Now",
              messages: [
                ...conversation.messages,
                { id: Date.now(), sender: "me", text, time: "Now", read: false },
              ],
            }
          : conversation
      )
    );
    setDraft("");
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  function archiveSelected() {
    if (!selectedConversation) return;
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? { ...conversation, archived: !conversation.archived }
          : conversation
      )
    );
    setActiveView("Inbox");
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

        <button className="compose-button" onClick={() => setDraft("")}>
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
            <span className="account-total">5</span>
          </button>
          {accounts.map((account) => (
            <button
              key={account.name}
              className={"account-row " + (activeAccount === account.name ? "account-row-active" : "")}
              onClick={() => setActiveAccount(account.name)}
            >
              <PlatformIcon platform={account.platform} size={16} />
              <span className="account-copy"><strong>{account.name}</strong><small>{account.description}</small></span>
              <span className="connection-dot" title="Demo account" />
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="sync-card">
            <div className="sync-icon"><ShieldCheck size={16} /></div>
            <div><strong>Private by design</strong><span>Connections are not active yet</span></div>
          </div>
          <button className="nav-item"><Settings2 size={17} /><span>Settings</span></button>
          <button className="nav-item"><CircleHelp size={17} /><span>Help & feedback</span></button>
          <div className="user-profile">
            <div className="user-avatar">TS</div>
            <div className="user-copy"><strong>My workspace</strong><small>Local prototype</small></div>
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
            <button className="text-action"><CheckCheck size={14} /> Mark all read</button>
          </div>

          {filteredConversations.length === 0 ? (
            <div className="empty-list">
              <div className="empty-icon"><Search size={20} /></div>
              <strong>No conversations found</strong>
              <span>Try another search or account filter.</span>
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
        <div className="list-footer"><span className="footer-live-dot" /> Demo data · Not connected to external accounts</div>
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
                <button className="icon-button" onClick={() => toggleStar(selectedConversation.id)} aria-label="Toggle star" title="Star conversation">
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

            {showDemoNotice && (
              <div className="demo-banner">
                <Sparkles size={15} />
                <span><strong>Prototype mode</strong> — these are sample conversations. Replies stay in this browser session.</span>
                <button onClick={() => setShowDemoNotice(false)} aria-label="Dismiss demo notice"><X size={14} /></button>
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
              <form className="composer" onSubmit={handleSend}>
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  placeholder={"Write a message to " + selectedConversation.name + "..."}
                  rows={2}
                  aria-label="Write a message"
                />
                <div className="composer-tools">
                  <div className="composer-left-tools">
                    <button type="button" className="icon-button" aria-label="Attach file" title="Attachments will be added later"><Paperclip size={17} /></button>
                    <button type="button" className="icon-button" aria-label="Emoji" title="Emoji"><Smile size={17} /></button>
                    <button type="button" className="ai-reply-button" title="AI replies coming later"><Sparkles size={14} /> AI draft</button>
                  </div>
                  <button type="submit" className="send-button" disabled={!draft.trim()}>
                    Send <Send size={14} />
                  </button>
                </div>
              </form>
              <div className="composer-hint">Press <kbd>Enter</kbd> to send · <kbd>Shift + Enter</kbd> for a new line</div>
            </div>
          </>
        ) : (
          <div className="empty-chat">
            <div className="empty-icon"><MessageCircle size={24} /></div>
            <strong>Select a conversation</strong>
            <span>Choose a person from your inbox to view the conversation.</span>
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
            <button className="quick-action"><Star size={15} /> {selectedConversation.starred ? "Remove star" : "Add to starred"}</button>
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
