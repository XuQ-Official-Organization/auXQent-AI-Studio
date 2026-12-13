import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp, AudioLines, ChevronDown, CircleHelp, Compass, FileText, Menu,
  MessageSquarePlus, MoreHorizontal, Paperclip, PanelLeftClose, Search,
  Settings2, ShieldCheck, Sparkles, X
} from "lucide-react";

type Message = { id: number; role: "user" | "assistant"; text: string };
type Chat = { id: number; title: string; messages: Message[] };

const TITLE_LIMIT = 30;
const starterPrompts = [
  { icon: "✦", title: "Plan something", text: "Help me turn an idea into a clear plan." },
  { icon: "⌘", title: "Write with me", text: "Draft, rewrite, or improve a piece of writing." },
  { icon: "⌁", title: "Explore a topic", text: "Explain a complex topic in a simple way." },
  { icon: "◫", title: "Work with files", text: "Summarize or analyze a document." }
];
const initialChats: Chat[] = [
  { id: 1, title: "AûXQént workspace overview", messages: [] },
  { id: 2, title: "Ideas and planning", messages: [] }
];

export default function App() {
  const [chats, setChats] = useState(initialChats);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState("AétherX");
  const [modelOpen, setModelOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const modelMenuRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeChat = chats.find(chat => chat.id === activeId);
  const visibleChats = useMemo(
    () => chats.filter(chat => chat.title.toLowerCase().includes(query.toLowerCase())),
    [chats, query]
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setActiveId(null);
        setDraft("");
        setSidebarOpen(false);
        textareaRef.current?.focus();
      }
      if (event.key === "Escape") {
        setModelOpen(false);
        setSidebarOpen(false);
        if (searchOpen) setSearchOpen(false);
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (modelMenuRef.current && !modelMenuRef.current.contains(event.target as Node)) {
        setModelOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [searchOpen]);

  function newChat() {
    setActiveId(null);
    setDraft("");
    setSidebarOpen(false);
    textareaRef.current?.focus();
  }

  function sendMessage(value = draft) {
    const text = value.trim();
    if (!text) return;
    const id = activeId ?? Date.now();
    const firstTitle = text.length > TITLE_LIMIT ? text.slice(0, TITLE_LIMIT) + "…" : text;
    const userMessage: Message = { id: Date.now(), role: "user", text };
    const assistantMessage: Message = {
      id: Date.now() + 1,
      role: "assistant",
      text: "This is the frontend preview of aûXQént AI Studio. The chat interface is working, but no AI provider or backend is connected yet. Your message has not been sent to an external model."
    };
    setChats(current => {
      const existing = current.find(chat => chat.id === id);
      if (existing) return current.map(chat => chat.id === id
        ? { ...chat, title: chat.messages.length ? chat.title : firstTitle, messages: [...chat.messages, userMessage, assistantMessage] }
        : chat);
      return [{ id, title: firstTitle, messages: [userMessage, assistantMessage] }, ...current];
    });
    setActiveId(id);
    setDraft("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setSidebarOpen(false);
  }

  return (
    <div className={`studio-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark">û</div>
          <div className="brand-name">aûXQént <span>AI Studio</span></div>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar"><X size={18}/></button>
        </div>
        <button className="new-chat" onClick={newChat}><MessageSquarePlus size={17}/> <span>New chat</span><kbd>⌘ K</kbd></button>
        <button className="side-action" onClick={() => setSearchOpen(v => !v)} aria-expanded={searchOpen}><Search size={17}/> Search chats</button>
        {searchOpen && <input className="search-input" autoFocus aria-label="Search conversations" placeholder="Search conversations…" value={query} onChange={e => setQuery(e.target.value)}/>}
        <div className="side-label">WORKSPACE</div>
        <button className="side-action unavailable" disabled title="Explore is not available in this frontend phase"><Compass size={17}/> Explore <span className="soon">Soon</span></button>
        <button className="side-action unavailable" disabled title="Library will be connected in a later phase"><FileText size={17}/> Library <span className="soon">Soon</span></button>
        <div className="history-heading"><span>RECENT</span><span className="history-count">{visibleChats.length}</span></div>
        <div className="chat-list">
          {visibleChats.map(chat => <button key={chat.id} className={`history-item ${activeId === chat.id ? "selected" : ""}`} onClick={() => { setActiveId(chat.id); setSidebarOpen(false); }}>
            <MessageSquarePlus size={15}/><span>{chat.title}</span>
          </button>)}
          {visibleChats.length === 0 && <div className="empty-search">No matching chats</div>}
        </div>
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-icon"><Sparkles size={16}/></div><div><strong>Your AI workspace</strong><p>One place for every model.</p></div></div>
          <div className="profile-row"><div className="avatar">E</div><div className="profile-copy"><strong>Personal workspace</strong><span>Free plan · Preview</span></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      {sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"/>}
      <main className="main-panel">
        <header className="topbar">
          <div className="top-left">
            <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar"><Menu size={19}/></button>
            <button className="icon-button desktop-collapse" onClick={() => setSidebarCollapsed(v => !v)} aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} aria-pressed={sidebarCollapsed}><PanelLeftClose size={18}/></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{activeChat?.title ?? "New chat"}</strong></div>
          </div>
          <div className="top-actions"><div className="status-pill"><span/> Frontend preview</div><button className="icon-button unavailable" aria-label="Settings are not available yet" title="Settings will be available in a later phase" disabled><Settings2 size={18}/></button></div>
        </header>

        <section className={`conversation ${activeChat?.messages.length ? "has-messages" : ""}`}>
          {!activeChat?.messages.length ? (
            <div className="welcome">
              {activeChat && <div className="empty-chat-context">You're in <strong>{activeChat.title}</strong>. Send a message to begin.</div>}
              <div className="welcome-orb"><div className="orb-core">û</div><span className="orb-spark spark-one">✦</span><span className="orb-spark spark-two">✧</span></div>
              <div className="eyebrow"><span/> YOUR PERSONAL AI WORKSPACE</div>
              <h1>What can we <em>create</em><br/>together?</h1>
              <p className="welcome-subtitle">A clearer space to think, create, and get things done.<br className="desktop-break"/> Choose a model and start a conversation.</p>
              <div className="prompt-grid">
                {starterPrompts.map(item => <button className="prompt-card" key={item.title} onClick={() => sendMessage(item.text)}><span className="prompt-icon">{item.icon}</span><span><strong>{item.title}</strong><small>{item.text}</small></span><ArrowUp size={15}/></button>)}
              </div>
            </div>
          ) : (
            <div className="message-thread">
              <div className="thread-heading"><span className="thread-dot"/> Conversation</div>
              {activeChat.messages.map(message => <div className={`message-row ${message.role}`} key={message.id}>
                {message.role === "assistant" ? <div className="assistant-avatar">û</div> : <div className="user-avatar">E</div>}
                <div className="message-content"><div className="message-author">{message.role === "assistant" ? "aûXQént" : "You"}</div><p>{message.text}</p></div>
              </div>)}
            </div>
          )}
        </section>

        <footer className="composer-area">
          <div className="composer-wrap">
            <div className="composer">
              <textarea ref={textareaRef} value={draft} onChange={e => { setDraft(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`; }} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="Message aûXQént…" rows={1} aria-label="Message aûXQént"/>
              <div className="composer-tools">
                <div className="composer-left"><button className="tool-button unavailable" disabled aria-label="File attachments are not available yet" title="Attachments are not connected yet"><Paperclip size={17}/></button>
                  <div className="model-picker" ref={modelMenuRef}>
                    <button className="model-select" onClick={() => setModelOpen(v => !v)} aria-haspopup="listbox" aria-expanded={modelOpen}><span className="model-indicator"/> {model} <ChevronDown size={14}/></button>
                    {modelOpen && <div className="model-menu" role="listbox" aria-label="Select a model"><div className="menu-title">SELECT A MODEL</div>{["AétherX", "OpenAI", "Anthropic", "Google", "Other provider"].map(name => <button key={name} role="option" aria-selected={model === name} onClick={() => {setModel(name);setModelOpen(false);}}><span className="model-indicator"/>{name}{model === name && <span className="selected-check">✓</span>}</button>)}<p>Provider connections will be added later.</p></div>}
                  </div>
                </div>
                <div className="composer-right"><button className="tool-button unavailable voice-button" disabled aria-label="Voice input is not available yet" title="Voice is not connected yet"><AudioLines size={17}/></button><button className="send-button" onClick={() => sendMessage()} disabled={!draft.trim()} aria-label="Send message"><ArrowUp size={18}/></button></div>
              </div>
            </div>
            <div className="composer-disclaimer"><ShieldCheck size={12}/> Preview mode · Messages stay in this browser session and are not sent to an AI provider.</div>
          </div>
          <div className="footer-note">aûXQént AI Studio can make mistakes. Verify important information.</div>
        </footer>
      </main>
      <button className="help-button unavailable" disabled aria-label="Help is not available yet" title="Help will be available in a later phase"><CircleHelp size={18}/></button>
    </div>
  );
}
