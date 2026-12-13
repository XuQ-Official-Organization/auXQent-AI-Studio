import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDown, ArrowUp, AudioLines, BookOpen, Check, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, Code2, Compass, Copy, FileText,
  FolderOpen, Globe2, Layers3, Library, Menu, MessageSquare, MessageSquarePlus,
  MoreHorizontal, Paperclip, PanelLeftClose, Plus, Search, Settings2, Shield,
  SlidersHorizontal, Sparkles, SquarePen, Trash2, X, Zap
} from "lucide-react";

type Message = { id: number; role: "user" | "assistant"; text: string };
type Chat = { id: number; title: string; messages: Message[] };
type Page = "chat" | "discover" | "library" | "settings";
type Mode = "Auto" | "Reasoning" | "Research" | "Fast";

const models = [
  { name: "AétherX", provider: "XûQ Intelligence", detail: "The native aûXQént model family", mark: "A", tone: "violet", state: "Preview" },
  { name: "GPT family", provider: "OpenAI", detail: "General-purpose and multimodal models", mark: "G", tone: "green", state: "Not connected" },
  { name: "Claude family", provider: "Anthropic", detail: "Writing, analysis, and long-context work", mark: "C", tone: "amber", state: "Not connected" },
  { name: "Gemini family", provider: "Google", detail: "Multimodal and connected workflows", mark: "✦", tone: "blue", state: "Not connected" },
  { name: "Kimi family", provider: "Moonshot AI", detail: "Research and document workflows", mark: "K", tone: "cyan", state: "Not connected" },
  { name: "DeepSeek family", provider: "DeepSeek", detail: "Technical and reasoning workflows", mark: "D", tone: "indigo", state: "Not connected" }
];

const starters = [
  { icon: Compass, title: "Research a topic", description: "Explore a subject and organize the key findings.", prompt: "Help me research a topic and organize the key findings." },
  { icon: SquarePen, title: "Write something", description: "Draft, rewrite, or sharpen an idea.", prompt: "Help me draft and improve a piece of writing." },
  { icon: Code2, title: "Build with code", description: "Think through a technical problem or project.", prompt: "Help me plan and solve a technical project." },
  { icon: FileText, title: "Understand a file", description: "Prepare to summarize or analyze a document.", prompt: "I want to analyze a document. Help me plan the review." }
];

const initialChats: Chat[] = [
  { id: 1, title: "Welcome to aûXQént", messages: [] },
  { id: 2, title: "Ideas and planning", messages: [] }
];

export default function App() {
  const [chats, setChats] = useState<Chat[]>(initialChats);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState("AétherX");
  const [modelOpen, setModelOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("Auto");
  const [modeOpen, setModeOpen] = useState(false);
  const [page, setPage] = useState<Page>("chat");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [toolsOpen, setToolsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState("General");
  const [toast, setToast] = useState("");
  const [chatMenu, setChatMenu] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  const activeChat = chats.find(chat => chat.id === activeId);
  const selectedModel = models.find(item => item.name === model) ?? models[0];
  const visibleChats = useMemo(() => chats.filter(chat => chat.title.toLowerCase().includes(query.toLowerCase())), [chats, query]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault(); setSearchOpen(true); setPage("chat");
      }
      if (event.key === "Escape") {
        setModelOpen(false); setModeOpen(false); setToolsOpen(false);
        setSidebarOpen(false); setChatMenu(null);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (modelRef.current && !modelRef.current.contains(target)) setModelOpen(false);
      if (modeRef.current && !modeRef.current.contains(target)) setModeOpen(false);
      if (toolsRef.current && !toolsRef.current.contains(target)) setToolsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => { window.removeEventListener("keydown", onKeyDown); document.removeEventListener("pointerdown", onPointerDown); };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function newChat() {
    setActiveId(null); setDraft(""); setPage("chat"); setSidebarOpen(false); setChatMenu(null);
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  }

  function sendMessage(value = draft) {
    const text = value.trim();
    if (!text) return;
    const id = activeId ?? Date.now();
    const title = text.length > 34 ? text.slice(0, 34) + "…" : text;
    const userMessage: Message = { id: Date.now(), role: "user", text };
    const assistantMessage: Message = {
      id: Date.now() + 1, role: "assistant",
      text: "This is the aûXQént AI Studio frontend preview. Your message is shown here to demonstrate the conversation experience, but it has not been sent to an AI model. Connect a backend and an authorized provider to enable real responses."
    };
    setChats(current => {
      const existing = current.find(chat => chat.id === id);
      if (existing) return current.map(chat => chat.id === id ? { ...chat, title: chat.messages.length ? chat.title : title, messages: [...chat.messages, userMessage, assistantMessage] } : chat);
      return [{ id, title, messages: [userMessage, assistantMessage] }, ...current];
    });
    setActiveId(id); setDraft(""); setPage("chat"); setSidebarOpen(false);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  async function copyText(text: string) {
    try { await navigator.clipboard.writeText(text); setToast("Copied to clipboard"); }
    catch { setToast("Clipboard access is unavailable in this browser"); }
  }

  function deleteChat(id: number) {
    setChats(current => current.filter(chat => chat.id !== id));
    if (activeId === id) setActiveId(null);
    setChatMenu(null); setToast("Conversation removed from this session");
  }

  const navItems = [
    { id: "chat" as Page, label: "Chat", icon: MessageSquare },
    { id: "discover" as Page, label: "Discover", icon: Compass },
    { id: "library" as Page, label: "Library", icon: Library }
  ];

  return (
    <div className={`studio-shell ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark">û</div>
          <div className="brand-name">aûXQént <span>AI Studio</span></div>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar"><X size={17}/></button>
        </div>
        <button className="new-chat" onClick={newChat}><MessageSquarePlus size={17}/><span>New chat</span><kbd>⌘ K</kbd></button>
        <button className={`side-action ${searchOpen ? "active" : ""}`} onClick={() => { setSearchOpen(v => !v); setPage("chat"); }} aria-expanded={searchOpen}><Search size={16}/> Search chats <kbd className="side-shortcut">⌘ K</kbd></button>
        {searchOpen && <div className="search-box"><Search size={14}/><input autoFocus aria-label="Search conversations" placeholder="Find a conversation…" value={query} onChange={e => setQuery(e.target.value)}/><button onClick={() => {setSearchOpen(false);setQuery("");}} aria-label="Close search"><X size={14}/></button></div>}
        <div className="side-label">WORKSPACE</div>
        {navItems.map(item => <button key={item.id} className={`side-action ${page === item.id ? "active" : ""}`} onClick={() => {setPage(item.id);setSidebarOpen(false);setChatMenu(null);}}><item.icon size={16}/>{item.label}{item.id === "chat" && <span className="nav-count">{chats.length}</span>}</button>)}
        <div className="history-heading"><span>RECENT</span><span className="history-count">{visibleChats.length}</span></div>
        <div className="chat-list">
          {visibleChats.map(chat => <div className="history-wrap" key={chat.id}>
            <button className={`history-item ${activeId === chat.id && page === "chat" ? "selected" : ""}`} onClick={() => {setActiveId(chat.id);setPage("chat");setSidebarOpen(false);setChatMenu(null);}}>
              <MessageSquare size={14}/><span>{chat.title}</span>
            </button>
            <button className="history-more" aria-label={`Options for ${chat.title}`} onClick={() => setChatMenu(chatMenu === chat.id ? null : chat.id)}><MoreHorizontal size={15}/></button>
            {chatMenu === chat.id && <div className="chat-context-menu"><button onClick={() => deleteChat(chat.id)}><Trash2 size={13}/> Delete chat</button></div>}
          </div>)}
          {visibleChats.length === 0 && <div className="empty-search">No matching conversations</div>}
        </div>
        <div className="sidebar-bottom">
          <div className="workspace-card"><div className="workspace-card-icon"><Sparkles size={16}/></div><div><strong>One space. Every model.</strong><p>Your unified AI workspace.</p></div></div>
          <button className="profile-row" onClick={() => {setPage("settings");setSettingsTab("Account");setSidebarOpen(false);}}>
            <div className="avatar">X</div><div className="profile-copy"><strong>Personal workspace</strong><span>Preview environment</span></div><MoreHorizontal size={17}/>
          </button>
        </div>
      </aside>

      {sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"/>}
      <main className="main-panel">
        <header className="topbar">
          <div className="top-left">
            <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={19}/></button>
            <button className="icon-button desktop-collapse" onClick={() => setSidebarCollapsed(v => !v)} aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}><PanelLeftClose size={17}/></button>
            <div className="breadcrumb"><span>aûXQént</span><ChevronRight size={12}/><strong>{page === "chat" ? (activeChat?.title ?? "New chat") : page === "discover" ? "Discover AI" : page === "library" ? "Library" : "Settings"}</strong></div>
          </div>
          <div className="top-actions">
            <div className="preview-badge"><span/> Preview</div>
            <button className={`icon-button top-settings ${page === "settings" ? "selected" : ""}`} onClick={() => {setPage("settings");setSidebarOpen(false);}} aria-label="Open settings"><Settings2 size={18}/></button>
          </div>
        </header>

        {page === "chat" && <section className={`conversation ${activeChat?.messages.length ? "has-messages" : ""}`}>
          {!activeChat?.messages.length ? <div className="welcome">
            <div className="welcome-mark"><div className="welcome-mark-core">û</div><span className="mark-star star-a">✦</span><span className="mark-star star-b">✧</span></div>
            <div className="eyebrow"><span/> YOUR UNIFIED AI WORKSPACE</div>
            <h1>One space for<br/><em>what's next.</em></h1>
            <p className="welcome-subtitle">Think clearly. Explore deeply. Create boldly.<br className="desktop-break"/> Choose a model and make something happen.</p>
            <div className="quick-actions">{starters.map(item => <button className="quick-card" key={item.title} onClick={() => sendMessage(item.prompt)}><span className="quick-icon"><item.icon size={17}/></span><span className="quick-copy"><strong>{item.title}</strong><small>{item.description}</small></span><ArrowUp size={14}/></button>)}</div>
            <div className="model-strip"><span>BUILT FOR MULTIPLE MODELS</span><div>{models.slice(0,5).map(item => <span className={`mini-model ${item.tone}`} key={item.name} title={item.name}>{item.mark}</span>)}</div><button onClick={() => setPage("discover")}>Explore models <ChevronRight size={12}/></button></div>
          </div> : <div className="message-thread">
            <div className="thread-toolbar"><div><span className="thread-dot"/>{activeChat.title}</div><button className="subtle-button" onClick={() => copyText(activeChat.messages.map(m => `${m.role === "user" ? "You" : "aûXQént"}: ${m.text}`).join("\n\n"))}><Copy size={13}/> Copy conversation</button></div>
            {activeChat.messages.map(message => <div className={`message-row ${message.role}`} key={message.id}>
              {message.role === "assistant" ? <div className="assistant-avatar">û</div> : <div className="user-avatar">Y</div>}
              <div className="message-content"><div className="message-author">{message.role === "assistant" ? "aûXQént" : "You"}{message.role === "assistant" && <span className="message-model">{model}</span>}</div><p>{message.text}</p>{message.role === "assistant" && <div className="message-actions"><button onClick={() => copyText(message.text)} aria-label="Copy response"><Copy size={13}/></button><span className="preview-note">Preview response</span></div>}</div>
            </div>)}
          </div>}
        </section>}

        {page === "discover" && <section className="page-scroll"><div className="page-heading"><div className="eyebrow"><span/> MODEL ECOSYSTEM</div><h1>Discover <em>intelligence.</em></h1><p>One workspace, multiple model families. Choose the right intelligence for the work ahead.</p></div>
          <div className="discover-feature"><div className="discover-feature-mark">✦</div><div><span className="feature-kicker">THE UNIFIED MODEL LAYER</span><h2>Different strengths. One experience.</h2><p>Explore model families and their intended strengths. Provider connections are not enabled in this preview.</p></div><span className="feature-tag">Preview</span></div>
          <div className="section-title-row"><h2>Model families</h2><span>{models.length} listed</span></div>
          <div className="model-grid">{models.map(item => <article className="model-card" key={item.name}><div className="model-card-top"><div className={`model-brand ${item.tone}`}>{item.mark}</div><span className={item.name === "AétherX" ? "state-preview" : "state-offline"}>{item.state}</span></div><h3>{item.name}</h3><div className="model-provider">{item.provider}</div><p>{item.detail}</p><button onClick={() => {setModel(item.name);setPage("chat");setToast(item.name === "AétherX" ? "AétherX selected · preview only" : `${item.name} selected · provider not connected`);}}>Select model <ChevronRight size={13}/></button></article>)}</div>
          <div className="honesty-note"><Shield size={15}/><span>Model selection is a frontend control only. Real inference requires a separately configured backend and provider authorization.</span></div>
        </section>}

        {page === "library" && <section className="page-scroll library-page"><div className="page-heading"><div className="eyebrow"><span/> YOUR KNOWLEDGE SPACE</div><h1>Your <em>library.</em></h1><p>A future home for files, saved conversations, and research materials.</p></div>
          <div className="library-empty"><div className="library-empty-icon"><FolderOpen size={25}/></div><h2>Your library is ready to take shape.</h2><p>File uploads, saved items, and document organization will appear here when the storage and backend services are implemented.</p><span className="feature-tag">Not connected in preview</span></div>
          <div className="library-capabilities"><div><BookOpen size={18}/><strong>Saved knowledge</strong><span>Keep useful answers and research together.</span></div><div><FileText size={18}/><strong>Documents</strong><span>Organize and revisit your files.</span></div><div><Layers3 size={18}/><strong>Collections</strong><span>Group related work in one place.</span></div></div>
        </section>}

        {page === "settings" && <section className="page-scroll settings-page"><div className="page-heading"><div className="eyebrow"><span/> WORKSPACE CONTROL</div><h1>Make it <em>yours.</em></h1><p>Manage your workspace preferences and review what is available in this preview.</p></div>
          <div className="settings-layout"><nav className="settings-nav">{["General","Appearance","Models","Privacy","Account"].map(tab => <button key={tab} className={settingsTab === tab ? "active" : ""} onClick={() => setSettingsTab(tab)}>{tab}</button>)}</nav>
            <div className="settings-content"><h2>{settingsTab}</h2>
              {settingsTab === "General" && <><div className="setting-row"><div><strong>Default model</strong><span>Choose the model selected when starting a new chat.</span></div><span className="setting-value">AétherX · Preview</span></div><div className="setting-row"><div><strong>Default mode</strong><span>Reasoning and research modes are interface controls only.</span></div><span className="setting-value">{mode}</span></div></>}
              {settingsTab === "Appearance" && <><div className="setting-row"><div><strong>Color theme</strong><span>Dark workspace with a violet accent palette.</span></div><span className="setting-value">Midnight violet</span></div><div className="setting-row"><div><strong>Layout</strong><span>Responsive layout adapts to mobile, tablet, and desktop.</span></div><span className="setting-value">Adaptive</span></div></>}
              {settingsTab === "Models" && <><div className="setting-row"><div><strong>Available model families</strong><span>AétherX, OpenAI, Anthropic, Google, Kimi, DeepSeek.</span></div><span className="setting-value">6 listed</span></div><div className="setting-row"><div><strong>Provider connections</strong><span>No API credentials or inference endpoints are configured.</span></div><span className="setting-value">Not connected</span></div></>}
              {settingsTab === "Privacy" && <><div className="setting-row"><div><strong>Preview message handling</strong><span>Messages are held in application memory and are not sent to AI providers.</span></div><span className="setting-value">Session only</span></div><div className="setting-row"><div><strong>External tools</strong><span>No external MCP execution or connected services are active.</span></div><span className="setting-value">Disabled</span></div></>}
              {settingsTab === "Account" && <><div className="setting-row"><div><strong>Workspace</strong><span>Personal aûXQént AI Studio preview.</span></div><span className="setting-value">Preview</span></div><div className="setting-row"><div><strong>Authentication</strong><span>Account sign-in and user profiles require backend implementation.</span></div><span className="setting-value">Not configured</span></div></>}
            </div>
          </div>
        </section>}

        {page === "chat" && <footer className="composer-area"><div className="composer-wrap">
          <div className="composer">
            <textarea ref={textareaRef} value={draft} onChange={e => {setDraft(e.target.value);e.target.style.height = "auto";e.target.style.height = `${Math.min(e.target.scrollHeight,180)}px`;}} onKeyDown={e => {if(e.key === "Enter" && !e.shiftKey){e.preventDefault();sendMessage();}}} placeholder="Message aûXQént…" rows={1} aria-label="Message aûXQént"/>
            <div className="composer-tools"><div className="composer-left">
              <div className="popover-anchor" ref={toolsRef}><button className={`tool-button ${toolsOpen ? "tool-active" : ""}`} onClick={() => setToolsOpen(v => !v)} aria-label="Open tools" aria-expanded={toolsOpen}><Plus size={18}/></button>
                {toolsOpen && <div className="tools-menu"><div className="menu-heading">WORKSPACE TOOLS</div><button disabled><Paperclip size={15}/> Add files <span>Coming later</span></button><button disabled><Globe2 size={15}/> Web research <span>Not connected</span></button><button disabled><Code2 size={15}/> Code execution <span>Not connected</span></button><button disabled><Activity size={15}/> Data analysis <span>Not connected</span></button></div>}
              </div>
              <div className="model-picker popover-anchor" ref={modelRef}><button className="model-select" onClick={() => setModelOpen(v => !v)} aria-haspopup="listbox" aria-expanded={modelOpen}><span className={`model-indicator ${selectedModel.tone}`}/>{model}<ChevronDown size={13}/></button>
                {modelOpen && <div className="model-menu" role="listbox" aria-label="Select a model"><div className="menu-heading">CHOOSE A MODEL</div>{models.map(item => <button key={item.name} role="option" aria-selected={model === item.name} onClick={() => {setModel(item.name);setModelOpen(false);}}><span className={`model-indicator ${item.tone}`}/><span className="model-option-copy"><strong>{item.name}</strong><small>{item.provider}</small></span>{model === item.name && <Check size={14} className="selected-check"/>}</button>)}<p>Provider connections are not active in preview.</p></div>}
              </div>
              <div className="mode-picker popover-anchor" ref={modeRef}><button className="mode-select" onClick={() => setModeOpen(v => !v)} aria-expanded={modeOpen}><SlidersHorizontal size={13}/><span>{mode}</span><ChevronDown size={12}/></button>
                {modeOpen && <div className="mode-menu"><div className="menu-heading">RESPONSE MODE</div>{(["Auto","Reasoning","Research","Fast"] as Mode[]).map(item => <button key={item} className={mode === item ? "chosen" : ""} onClick={() => {setMode(item);setModeOpen(false);}}><span>{item}</span>{mode === item && <Check size={13}/>}</button>)}<p>Mode selection is a UI preference in this preview.</p></div>}
              </div>
            </div><div className="composer-right"><button className="tool-button voice-button" disabled title="Voice is not connected yet" aria-label="Voice input unavailable"><AudioLines size={17}/></button><button className="send-button" onClick={() => sendMessage()} disabled={!draft.trim()} aria-label="Send message"><ArrowUp size={18}/></button></div></div>
          </div>
          <div className="composer-disclaimer"><Shield size={12}/> Preview mode · Messages stay in this browser session and are not sent to an AI provider.</div>
        </div><div className="footer-note">aûXQént AI Studio can make mistakes. Verify important information.</div></footer>}

        <button className="help-button" onClick={() => setToast("Help center will be connected in a later phase")} aria-label="Help"><CircleHelp size={17}/></button>
      </main>
      {toast && <div className="toast"><Check size={14}/>{toast}</div>}
    </div>
  );
}
