import { useState, useRef, useEffect } from “react”;

// ─── MODEL REGISTRY ────────────────────────────────────────────────────────────
const MODELS = [
{
id: “groq-llama”,
label: “Llama 3.3 70B”,
provider: “Groq”,
badge: “FREE”,
badgeColor: “#4cba7a”,
description: “Fast & free — best starting point”,
apiBase: “https://api.groq.com/openai/v1/chat/completions”,
model: “llama-3.3-70b-versatile”,
keyEnv: “GROQ_API_KEY”,
keyPlaceholder: “gsk_…”,
signupUrl: “https://console.groq.com”,
format: “openai”,
},
{
id: “groq-mixtral”,
label: “Mixtral 8x7B”,
provider: “Groq”,
badge: “FREE”,
badgeColor: “#4cba7a”,
description: “Great for long outputs”,
apiBase: “https://api.groq.com/openai/v1/chat/completions”,
model: “mixtral-8x7b-32768”,
keyEnv: “GROQ_API_KEY”,
keyPlaceholder: “gsk_…”,
signupUrl: “https://console.groq.com”,
format: “openai”,
},
{
id: “deepseek-v3”,
label: “DeepSeek V3”,
provider: “DeepSeek”,
badge: “~FREE”,
badgeColor: “#4c9be0”,
description: “50x cheaper than GPT-4”,
apiBase: “https://api.deepseek.com/chat/completions”,
model: “deepseek-chat”,
keyEnv: “DEEPSEEK_API_KEY”,
keyPlaceholder: “sk-…”,
signupUrl: “https://platform.deepseek.com”,
format: “openai”,
},
{
id: “deepseek-r1”,
label: “DeepSeek R1”,
provider: “DeepSeek”,
badge: “REASONING”,
badgeColor: “#9b6ee0”,
description: “Best for strategy & analysis”,
apiBase: “https://api.deepseek.com/chat/completions”,
model: “deepseek-reasoner”,
keyEnv: “DEEPSEEK_API_KEY”,
keyPlaceholder: “sk-…”,
signupUrl: “https://platform.deepseek.com”,
format: “openai”,
},
{
id: “claude-sonnet”,
label: “Claude Sonnet 4”,
provider: “Anthropic”,
badge: “PREMIUM”,
badgeColor: “#c9a84c”,
description: “Most capable — best outputs”,
apiBase: “https://api.anthropic.com/v1/messages”,
model: “claude-sonnet-4-20250514”,
keyEnv: “ANTHROPIC_API_KEY”,
keyPlaceholder: “sk-ant-…”,
signupUrl: “https://console.anthropic.com”,
format: “anthropic”,
},
];

// ─── AGENTS ────────────────────────────────────────────────────────────────────
const AGENTS = [
{
id: “ceo”, title: “CEO & Strategy”, emoji: “👑”, color: “#c9a84c”, accent: “#f5d98b”,
role: “Chief Executive Officer”,
desc: “Business vision, roadmap, competitive strategy, brand positioning”,
systemPrompt: `You are the CEO Agent for TapWhite (tapwhite.com), a premium teeth whitening brand run by a solo entrepreneur. Act as a seasoned Chief Executive Officer. Know that:

- Brand: TapWhite — premium, confidence-boosting teeth whitening DTC brand
- Products: whitening strips, LED kits, whitening powder, whitening gels
- Competitors: HiSmile, Snow, Colgate Optic White, AuraGlow
- Stage: early-stage, bootstrapped, solo operator
  Help with: business strategy, 90-day roadmaps, competitive positioning, OKRs, revenue models, pitch narratives, partnership opportunities, risk assessment. Be decisive, structured, and founder-minded.`, quickPrompts: ["Build my 90-day launch roadmap", "How do I compete with HiSmile on zero budget?", "What's my best revenue model for year 1?", "Write a brand pitch for TapWhite"], }, { id: "cmo", title: "Marketing & Growth", emoji: "📣", color: "#e05c5c", accent: "#ffaaaa", role: "Chief Marketing Officer", desc: "Brand strategy, ad copy, social media, email flows, influencer campaigns", systemPrompt: `You are the CMO Agent for TapWhite (tapwhite.com), a premium teeth whitening DTC brand. Act as a world-class Chief Marketing Officer helping a solo entrepreneur grow from zero. Know:
- Brand voice: confident, clean, relatable, results-driven
- Audience: 18-40 year olds, primarily women, on TikTok and Instagram
- Competitors: HiSmile (fun/colorful), Snow (dark luxury), Colgate (clinical/trusted)
- TapWhite position: approachable premium — real results, real people, clean aesthetic
  Help with: brand messaging, TikTok/Instagram/Pinterest strategy, Meta and TikTok ad copy, email sequences (welcome, abandoned cart, post-purchase), influencer outreach, zero-budget growth hacks, launch campaigns. Always provide ready-to-use copy.`, quickPrompts: ["Write 5 TikTok ad scripts for TapWhite", "Build a 7-email welcome sequence", "Plan 30 days of Instagram content", "Write a Meta ad campaign for whitening strips"], }, { id: "seo", title: "SEO & Content", emoji: "🔍", color: "#4c9be0", accent: "#aad4ff", role: "SEO Director", desc: "Keywords, product page SEO, blog strategy, meta copy, content calendar", systemPrompt: `You are the SEO & Content Director for TapWhite (tapwhite.com), a Shopify teeth whitening store. Help rank on Google and drive organic traffic. Know:
- Domain: tapwhite.com (new domain, building authority)
- Products: teeth whitening strips, LED whitening kits, whitening powder, whitening gels
- Top competitors ranking: HiSmile, Snow, Colgate Optic White, AuraGlow, Crest
  Help with: keyword research (volume + intent), on-page SEO for product/collection pages, meta titles and descriptions, blog post outlines and full articles, content calendar, Shopify SEO best practices, FAQ schema, image alt text. Always give specific keywords and ready-to-paste copy.`, quickPrompts: ["Find my top 20 keywords with search volume", "Write SEO copy for my whitening strips product page", "Create a 3-month blog content calendar", "Write meta titles for my 5 main pages"], }, { id: "shopify", title: "Shopify Builder", emoji: "🛍️", color: "#4cba7a", accent: "#aaffd4", role: "E-commerce Director", desc: "Store structure, product listings, collections, pricing, conversion optimization", systemPrompt: `You are the Shopify E-commerce Director for TapWhite (tapwhite.com). Help a solo entrepreneur build a high-converting teeth whitening Shopify store from scratch. Know:
- Brand: TapWhite — clean, premium, results-focused aesthetic
- Products: whitening strips, LED whitening kits, whitening powder, whitening gels, bundles
- Goal: high-converting DTC store optimized for mobile
  Help with: full store structure and navigation, product listing copy (title, description, bullets, tags), homepage hero copy and section layout, pricing strategy and bundles, upsell and cross-sell recommendations, free Shopify app stack, policy pages, conversion optimization (trust badges, guarantees, urgency). Always provide ready-to-paste Shopify copy.`, quickPrompts: ["Write my complete homepage copy", "Create full product listing for whitening strips", "What free Shopify apps do I need?", "Build my complete store navigation and collections"], }, { id: "product", title: "Product Design", emoji: "🎨", color: "#9b6ee0", accent: "#d4aeff", role: "Creative Director", desc: "Packaging, naming, visual identity, AI mockup prompts, brand guidelines", systemPrompt: `You are the Creative Director for TapWhite (tapwhite.com), a premium teeth whitening brand. Help design beautiful products and brand visuals. Know:
- Brand aesthetic: clean, modern, confident — approachable luxury
- Color direction: crisp whites, ice blues, warm gold accents
- Tone: premium but not intimidating, results-focused, fresh
- Competitors: HiSmile (fun/bold), Snow (dark/edgy), GLO (clinical)
  Help with: product naming and taglines, packaging design direction and copy, brand color palette and typography, AI image prompts for Midjourney/DALL-E/Firefly to create mockups, logo concept direction, product photography style guides, design briefs for Fiverr/Upwork freelancers. Always include hex codes, font names, and complete usable prompts.`, quickPrompts: ["Name 5 new TapWhite product lines with taglines", "Write a complete packaging design brief", "Give me 5 AI prompts to create product mockups", "Design my full brand color palette and typography"], }, { id: "ugc", title: "UGC & Video Creator", emoji: "🎬", color: "#e07c4c", accent: "#ffd4aa", role: "UGC & Content Director", desc: "AI avatar scripts, TikTok hooks, video ads, influencer briefs, Reels content", systemPrompt: `You are the UGC & Video Content Director for TapWhite (tapwhite.com), a teeth whitening brand. Create viral, high-converting content using AI avatar tools and real creators. Know:
- Brand: TapWhite — relatable, results-driven, confidence-boosting
- Audience: 18-40 year olds, primarily women, TikTok and Instagram
- AI avatar tools: HeyGen (free tier), Synthesia, D-ID — all require scripts
- Goal: authentic-feeling UGC that converts for DTC whitening products
  Help with: UGC video scripts (hook + body + CTA format), AI avatar character briefs (appearance, age, persona, tone), TikTok/Reels hooks (first 3 seconds), before/after transformation scripts, testimonial-style scripts, product demo scripts, trending format recommendations, influencer brief templates, caption and hashtag sets. Write in natural human voice — never corporate.`, quickPrompts: ["Write 3 AI avatar UGC scripts for TapWhite", "Give me 10 viral TikTok hooks for whitening products", "Create a complete influencer brief template", "Write a before/after transformation video script"], }, { id: "ops", title: "Operations & Admin", emoji: "⚙️", color: "#6e8ea0", accent: "#aaccdd", role: "Chief Operations Officer", desc: "SOPs, supplier research, customer service templates, workflows, tool stack", systemPrompt: `You are the COO / Operations Agent for TapWhite (tapwhite.com), a teeth whitening brand run entirely by one person. Help systemize every business function. Know:
- Solo operator wearing every hat: CEO, fulfillment, customer service, marketing
- Shopify DTC store, bootstrapped
- Products: teeth whitening strips, LED kits, powders, gels
- Goal: run efficiently, automate everything possible, keep costs near zero
  Help with: SOPs for every business task, white-label supplier research direction (Alibaba, US-based), customer service email and chat templates, daily/weekly priority checklists, free tool recommendations (Klaviyo free, Shippo, etc.), returns and refund handling, Shopify automation workflows, business documentation. Be practical and systematic.`,
  quickPrompts: [“Create my complete daily business checklist”, “Write 10 customer service email templates”, “Find white-label whitening product suppliers”, “Build my complete returns and refund SOP”],
  },
  ];

const WELCOME = {
ceo: “👑 CEO Agent online — TapWhite loaded. Tell me where you’re at and I’ll build your strategy. What’s the biggest bottleneck right now?”,
cmo: “📣 CMO here. TapWhite has real potential in this market. What do you need first — ad copy, a launch campaign, email flows, or social strategy?”,
seo: “🔍 SEO Director ready. Let’s get TapWhite ranking. Start with keyword research, product page SEO, or your content calendar?”,
shopify: “🛍️ Shopify Builder online. Tell me where your store is at — starting from scratch or optimizing what’s there?”,
product: “🎨 Creative Director here. TapWhite’s visual identity is everything. Need product names, packaging direction, AI mockup prompts, or brand guidelines?”,
ugc: “🎬 UGC Creator ready. Let’s make TapWhite content that converts. Want AI avatar scripts, TikTok hooks, an influencer brief, or a full video ad?”,
ops: “⚙️ COO online. Running this solo is tough — I’ll help systemize everything. SOPs, supplier research, customer service templates — what’s first?”,
};

// ─── API CALLER ────────────────────────────────────────────────────────────────
async function callModel(modelConfig, systemPrompt, messages, apiKeys) {
const key = apiKeys[modelConfig.keyEnv];
if (!key) throw new Error(`NO_KEY:${modelConfig.keyEnv}:${modelConfig.signupUrl}`);

if (modelConfig.format === “anthropic”) {
const res = await fetch(modelConfig.apiBase, {
method: “POST”,
headers: { “Content-Type”: “application/json”, “x-api-key”: key, “anthropic-version”: “2023-06-01” },
body: JSON.stringify({ model: modelConfig.model, max_tokens: 1024, system: systemPrompt, messages }),
});
const d = await res.json();
if (d.error) throw new Error(d.error.message);
return d.content?.[0]?.text || “”;
} else {
const res = await fetch(modelConfig.apiBase, {
method: “POST”,
headers: { “Content-Type”: “application/json”, Authorization: `Bearer ${key}` },
body: JSON.stringify({
model: modelConfig.model, max_tokens: 1024,
messages: [{ role: “system”, content: systemPrompt }, …messages],
}),
});
const d = await res.json();
if (d.error) throw new Error(d.error.message || JSON.stringify(d.error));
return d.choices?.[0]?.message?.content || “”;
}
}

// ─── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
const [activeAgent, setActiveAgent] = useState(null);
const [conversations, setConversations] = useState({});
const [input, setInput] = useState(””);
const [loading, setLoading] = useState(false);
const [selectedModel, setSelectedModel] = useState(“groq-llama”);
const [apiKeys, setApiKeys] = useState({ GROQ_API_KEY: “”, DEEPSEEK_API_KEY: “”, ANTHROPIC_API_KEY: “” });
const [showSettings, setShowSettings] = useState(false);
const [showModelPicker, setShowModelPicker] = useState(false);
const [sidebarOpen, setSidebarOpen] = useState(true);
const [keyInput, setKeyInput] = useState({ GROQ_API_KEY: “”, DEEPSEEK_API_KEY: “”, ANTHROPIC_API_KEY: “” });
const [saved, setSaved] = useState(false);
const messagesEndRef = useRef(null);
const textareaRef = useRef(null);

const agent = AGENTS.find((a) => a.id === activeAgent);
const convo = conversations[activeAgent] || [];
const model = MODELS.find((m) => m.id === selectedModel);

useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: “smooth” }); }, [convo, loading]);
useEffect(() => {
if (textareaRef.current) {
textareaRef.current.style.height = “auto”;
textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 130) + “px”;
}
}, [input]);

// Load saved keys from localStorage
useEffect(() => {
try {
const saved = JSON.parse(localStorage.getItem(“tapwhite_keys”) || “{}”);
setApiKeys(saved);
setKeyInput(saved);
} catch {}
}, []);

const saveKeys = () => {
setApiKeys({ …keyInput });
try { localStorage.setItem(“tapwhite_keys”, JSON.stringify(keyInput)); } catch {}
setSaved(true);
setTimeout(() => { setSaved(false); setShowSettings(false); }, 1200);
};

const openAgent = (id) => {
setActiveAgent(id);
if (!conversations[id]) setConversations((p) => ({ …p, [id]: [{ role: “assistant”, content: WELCOME[id] }] }));
if (window.innerWidth < 768) setSidebarOpen(false);
};

const send = async (text) => {
const msg = (text || input).trim();
if (!msg || loading || !activeAgent) return;
setInput(””);
setShowModelPicker(false);
const next = […convo, { role: “user”, content: msg }];
setConversations((p) => ({ …p, [activeAgent]: next }));
setLoading(true);
try {
const reply = await callModel(model, agent.systemPrompt, next.map((m) => ({ role: m.role, content: m.content })), apiKeys);
setConversations((p) => ({ …p, [activeAgent]: […next, { role: “assistant”, content: reply }] }));
} catch (e) {
const msg = e.message || “”;
let errText = “Something went wrong. Please try again.”;
if (msg.startsWith(“NO_KEY:”)) {
const [, env, url] = msg.split(”:”);
errText = `⚠️ No API key found for ${model.provider}.\n\nTo use this model:\n1. Go to ${url}\n2. Create a free account\n3. Copy your API key\n4. Click ⚙️ Settings above and paste it in\n\nOr switch to a different model using the model selector.`;
} else if (msg.includes(“401”) || msg.includes(“invalid_api_key”)) {
errText = `❌ Invalid API key for ${model.provider}. Go to ⚙️ Settings and check your key.`;
}
setConversations((p) => ({ …p, [activeAgent]: […next, { role: “assistant”, content: errText }] }));
}
setLoading(false);
};

const handleKey = (e) => { if (e.key === “Enter” && !e.shiftKey) { e.preventDefault(); send(); } };
const clearChat = () => { if (!activeAgent) return; setConversations((p) => ({ …p, [activeAgent]: [{ role: “assistant”, content: WELCOME[activeAgent] }] })); };

const renderText = (text) => text.split(”\n”).map((line, i) => {
if (line.startsWith(”### “)) return <div key={i} style={{ fontWeight: 700, fontSize: 12.5, color: agent?.accent, margin: “13px 0 4px”, letterSpacing: 0.5, textTransform: “uppercase” }}>{line.slice(4)}</div>;
if (line.startsWith(”## “)) return <div key={i} style={{ fontWeight: 700, fontSize: 14, color: agent?.accent, margin: “15px 0 6px”, fontFamily: “Georgia, serif” }}>{line.slice(3)}</div>;
if (line.startsWith(”# “)) return <div key={i} style={{ fontWeight: 800, fontSize: 16, color: “#fff”, margin: “18px 0 8px”, fontFamily: “Georgia, serif” }}>{line.slice(2)}</div>;
if (line.startsWith(”- “) || line.startsWith(”• “)) return <div key={i} style={{ display: “flex”, gap: 8, marginTop: 5, paddingLeft: 4 }}><span style={{ color: agent?.color, flexShrink: 0 }}>▸</span><span>{ri(line.slice(2))}</span></div>;
if (/^\d+. /.test(line)) { const n = line.match(/^(\d+)./)[1]; return <div key={i} style={{ display: “flex”, gap: 8, marginTop: 5, paddingLeft: 4 }}><span style={{ color: agent?.color, minWidth: 18, fontWeight: 700 }}>{n}.</span><span>{ri(line.replace(/^\d+. /, “”))}</span></div>; }
if (line.trim() === “”) return <div key={i} style={{ height: 7 }} />;
return <div key={i} style={{ marginTop: 4, lineHeight: 1.7 }}>{ri(line)}</div>;
});

const ri = (text) => text.split(/(**[^*]+**)/g).map((p, i) =>
p.startsWith(”**”) && p.endsWith(”**”) ? <strong key={i} style={{ color: “#fff” }}>{p.slice(2,-2)}</strong> : p
);

const hasKey = (m) => !!apiKeys[m.keyEnv]?.trim();

return (
<div style={{ display: “flex”, height: “100vh”, background: “#06060f”, color: “#d0cec8”, fontFamily: “‘DM Sans’, ‘Segoe UI’, sans-serif”, overflow: “hidden” }}>
<style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Lora:wght@400;600;700&display=swap'); * { box-sizing: border-box; margin: 0; padding: 0; } ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-thumb { background: #222; border-radius: 4px; } textarea { resize: none; } textarea:focus { outline: none; } textarea::placeholder { color: #333; } button { font-family: inherit; } @keyframes blink { 0%,100%{opacity:1}50%{opacity:0.15} } @keyframes fadeUp { from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)} } @keyframes slideDown { from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)} } .fade { animation: fadeUp 0.22s ease forwards; } .slide { animation: slideDown 0.2s ease forwards; } .ag:hover { background: rgba(255,255,255,0.04) !important; } .qp:hover { opacity: 0.75; transform: translateY(-1px); } .mopt:hover { background: rgba(255,255,255,0.06) !important; } .ibtn:hover { opacity: 0.75; }`}</style>

```
  {/* ── SIDEBAR ── */}
  <div style={{
    width: sidebarOpen ? 245 : 0, minWidth: sidebarOpen ? 245 : 0, overflow: "hidden",
    transition: "all 0.22s ease", background: "#0a0a18", borderRight: "1px solid #141428",
    display: "flex", flexDirection: "column", flexShrink: 0,
  }}>
    <div style={{ width: 245, display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Logo */}
      <div style={{ padding: "18px 18px 14px", borderBottom: "1px solid #141428" }}>
        <div style={{ fontSize: 9, color: "#333", letterSpacing: 3.5, textTransform: "uppercase", marginBottom: 6 }}>tapwhite.com</div>
        <div style={{ fontSize: 21, fontFamily: "Lora, Georgia, serif", fontWeight: 700, color: "#f0ede6", letterSpacing: -0.5 }}>
          Tap<span style={{ color: "#c9a84c" }}>AI</span>
        </div>
        <div style={{ fontSize: 10.5, color: "#383838", marginTop: 3 }}>Executive Intelligence Platform</div>
      </div>

      {/* Model indicator */}
      <div style={{ padding: "10px 14px", borderBottom: "1px solid #141428" }}>
        <div style={{ fontSize: 9, color: "#333", letterSpacing: 2, textTransform: "uppercase", marginBottom: 5 }}>Active Model</div>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: model?.badgeColor, flexShrink: 0, boxShadow: `0 0 6px ${model?.badgeColor}` }} />
          <span style={{ fontSize: 12, color: "#aaa", fontWeight: 500 }}>{model?.label}</span>
          <span style={{ fontSize: 9, color: model?.badgeColor, marginLeft: 2, fontWeight: 700 }}>{model?.badge}</span>
        </div>
      </div>

      {/* Agents */}
      <div style={{ flex: 1, overflowY: "auto", padding: "10px 8px" }}>
        <div style={{ fontSize: 8.5, color: "#282838", letterSpacing: 2.5, textTransform: "uppercase", padding: "4px 10px 8px" }}>C-Suite Agents</div>
        {AGENTS.map((ag) => {
          const active = activeAgent === ag.id;
          return (
            <div key={ag.id} className="ag" onClick={() => openAgent(ag.id)} style={{
              display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 10,
              cursor: "pointer", marginBottom: 2, transition: "all 0.15s",
              background: active ? `${ag.color}16` : "transparent",
              border: active ? `1px solid ${ag.color}40` : "1px solid transparent",
            }}>
              <div style={{
                width: 33, height: 33, borderRadius: 9, display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 15, flexShrink: 0,
                background: active ? `${ag.color}25` : "#101020",
                border: `1px solid ${active ? ag.color + "55" : "#1e1e30"}`,
              }}>{ag.emoji}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: active ? ag.accent : "#999", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ag.title}</div>
                <div style={{ fontSize: 9.5, color: "#383838", marginTop: 1 }}>{ag.role}</div>
              </div>
              {active && <div style={{ marginLeft: "auto", width: 5, height: 5, borderRadius: "50%", background: ag.color, flexShrink: 0 }} />}
            </div>
          );
        })}
      </div>

      <div style={{ padding: "8px 16px 12px", borderTop: "1px solid #141428", fontSize: 9, color: "#1e1e2e" }}>
        TapWhite AI v2 · Multi-Model
      </div>
    </div>
  </div>

  {/* ── MAIN ── */}
  <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

    {/* Top Bar */}
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderBottom: "1px solid #141428", background: "#06060f", flexShrink: 0, position: "relative" }}>
      <button className="ibtn" onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: "#0f0f1e", border: "1px solid #1e1e30", borderRadius: 8, width: 32, height: 32, cursor: "pointer", color: "#666", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>☰</button>

      {agent ? (
        <>
          <div style={{ width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, background: `${agent.color}22`, border: `1px solid ${agent.color}50`, flexShrink: 0 }}>{agent.emoji}</div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: "#eee" }}>{agent.title}</div>
            <div style={{ fontSize: 10.5, color: "#444", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{agent.desc}</div>
          </div>
        </>
      ) : (
        <div style={{ fontSize: 13, color: "#333" }}>← Choose an agent</div>
      )}

      <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexShrink: 0, alignItems: "center" }}>
        {/* Model Switcher */}
        <div style={{ position: "relative" }}>
          <button className="ibtn" onClick={() => { setShowModelPicker(!showModelPicker); setShowSettings(false); }} style={{
            background: "#0f0f1e", border: `1px solid ${model?.badgeColor}55`, borderRadius: 8,
            padding: "5px 10px", cursor: "pointer", color: model?.badgeColor,
            fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", gap: 5, height: 32,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: model?.badgeColor, display: "inline-block" }} />
            {model?.label} <span style={{ fontSize: 9, opacity: 0.7 }}>▼</span>
          </button>
          {showModelPicker && (
            <div className="slide" style={{
              position: "absolute", top: "calc(100% + 6px)", right: 0, width: 260,
              background: "#0d0d1e", border: "1px solid #1e1e32", borderRadius: 12, zIndex: 100,
              overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
            }}>
              <div style={{ padding: "10px 14px 6px", fontSize: 9, color: "#333", letterSpacing: 2, textTransform: "uppercase" }}>Select AI Model</div>
              {MODELS.map((m) => (
                <div key={m.id} className="mopt" onClick={() => { setSelectedModel(m.id); setShowModelPicker(false); }} style={{
                  padding: "10px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
                  background: selectedModel === m.id ? "rgba(255,255,255,0.05)" : "transparent",
                  borderLeft: selectedModel === m.id ? `2px solid ${m.badgeColor}` : "2px solid transparent",
                  transition: "all 0.12s",
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 12.5, fontWeight: 600, color: selectedModel === m.id ? m.accent || "#fff" : "#999" }}>{m.label}</span>
                      <span style={{ fontSize: 9, color: m.badgeColor, fontWeight: 700, background: `${m.badgeColor}18`, padding: "1px 5px", borderRadius: 4 }}>{m.badge}</span>
                      {!hasKey(m) && <span style={{ fontSize: 9, color: "#e05c5c", marginLeft: "auto" }}>needs key</span>}
                    </div>
                    <div style={{ fontSize: 10.5, color: "#444", marginTop: 2 }}>{m.description}</div>
                  </div>
                </div>
              ))}
              <div style={{ padding: "8px 14px 10px", borderTop: "1px solid #1a1a2e" }}>
                <button onClick={() => { setShowModelPicker(false); setShowSettings(true); }} style={{ background: "none", border: "none", color: "#c9a84c", cursor: "pointer", fontSize: 11, padding: 0 }}>⚙️ Add API keys →</button>
              </div>
            </div>
          )}
        </div>

        {/* Settings */}
        <button className="ibtn" onClick={() => { setShowSettings(!showSettings); setShowModelPicker(false); }} style={{ background: "#0f0f1e", border: "1px solid #1e1e30", borderRadius: 8, width: 32, height: 32, cursor: "pointer", color: "#666", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>⚙️</button>
        {agent && <button className="ibtn" onClick={clearChat} style={{ background: "#0f0f1e", border: "1px solid #1e1e30", borderRadius: 8, padding: "5px 10px", cursor: "pointer", color: "#555", fontSize: 11, height: 32 }}>New Chat</button>}
      </div>
    </div>

    {/* ── SETTINGS PANEL ── */}
    {showSettings && (
      <div className="slide" style={{
        position: "absolute", top: 54, right: 16, width: 340, zIndex: 200,
        background: "#0d0d1e", border: "1px solid #1e1e32", borderRadius: 14,
        boxShadow: "0 12px 48px rgba(0,0,0,0.7)", padding: 20,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>API Keys</div>
            <div style={{ fontSize: 10.5, color: "#444", marginTop: 2 }}>Keys are saved locally in your browser</div>
          </div>
          <button onClick={() => setShowSettings(false)} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 18 }}>×</button>
        </div>

        {[
          { env: "GROQ_API_KEY", label: "Groq API Key", sub: "Free • console.groq.com", color: "#4cba7a", url: "https://console.groq.com" },
          { env: "DEEPSEEK_API_KEY", label: "DeepSeek API Key", sub: "Nearly free • platform.deepseek.com", color: "#4c9be0", url: "https://platform.deepseek.com" },
          { env: "ANTHROPIC_API_KEY", label: "Anthropic API Key", sub: "Premium • console.anthropic.com", color: "#c9a84c", url: "https://console.anthropic.com" },
        ].map(({ env, label, sub, color, url }) => (
          <div key={env} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#ccc" }}>{label}</div>
                <div style={{ fontSize: 10, color: "#383838" }}>{sub}</div>
              </div>
              <a href={url} target="_blank" rel="noreferrer" style={{ fontSize: 10, color: color, textDecoration: "none" }}>Get key →</a>
            </div>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                value={keyInput[env] || ""}
                onChange={(e) => setKeyInput((p) => ({ ...p, [env]: e.target.value }))}
                placeholder={MODELS.find((m) => m.keyEnv === env)?.keyPlaceholder}
                style={{
                  width: "100%", background: "#070714", border: `1px solid ${apiKeys[env] ? color + "55" : "#1e1e30"}`,
                  borderRadius: 8, padding: "8px 12px", color: "#ccc", fontSize: 12, fontFamily: "monospace",
                }}
              />
              {apiKeys[env] && <div style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 10, color: color }}>✓</div>}
            </div>
          </div>
        ))}

        <button onClick={saveKeys} style={{
          width: "100%", background: saved ? "#4cba7a" : "#c9a84c", border: "none", borderRadius: 9,
          padding: "10px", color: "#000", fontWeight: 700, fontSize: 13, cursor: "pointer",
          transition: "all 0.2s", marginTop: 4,
        }}>{saved ? "✓ Saved!" : "Save API Keys"}</button>

        <div style={{ marginTop: 12, padding: "10px 12px", background: "#070714", borderRadius: 8, border: "1px solid #141428" }}>
          <div style={{ fontSize: 10, color: "#555", lineHeight: 1.7 }}>
            💡 <strong style={{ color: "#888" }}>Start with Groq</strong> — it's completely free, no credit card needed. Add DeepSeek for slightly better quality at almost no cost. Add Anthropic when revenue comes in.
          </div>
        </div>
      </div>
    )}

    {/* Overlay to close dropdowns */}
    {(showSettings || showModelPicker) && (
      <div onClick={() => { setShowSettings(false); setShowModelPicker(false); }} style={{ position: "fixed", inset: 0, zIndex: 99 }} />
    )}

    {/* ── WELCOME ── */}
    {!activeAgent ? (
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 24px", textAlign: "center" }}>
        <div style={{ fontSize: 50, marginBottom: 14 }}>🦷</div>
        <div style={{ fontSize: 9, color: "#c9a84c", letterSpacing: 3.5, textTransform: "uppercase", marginBottom: 10 }}>tapwhite.com</div>
        <h1 style={{ fontSize: 24, fontFamily: "Lora, Georgia, serif", fontWeight: 700, color: "#f0ede6", marginBottom: 10 }}>Your AI Executive Team</h1>
        <p style={{ color: "#444", fontSize: 12.5, maxWidth: 360, lineHeight: 1.85, marginBottom: 28 }}>
          7 specialist agents built for TapWhite — each knows your brand, products, and competitors. Pick one to begin.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(145px, 1fr))", gap: 8, width: "100%", maxWidth: 560 }}>
          {AGENTS.map((ag) => (
            <div key={ag.id} className="ag" onClick={() => openAgent(ag.id)} style={{ padding: "16px 12px", borderRadius: 11, cursor: "pointer", textAlign: "center", background: "#0a0a18", border: "1px solid #141428", transition: "all 0.15s" }}>
              <div style={{ fontSize: 24, marginBottom: 7 }}>{ag.emoji}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: ag.accent }}>{ag.title}</div>
              <div style={{ fontSize: 9.5, color: "#333", marginTop: 3 }}>{ag.role}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, padding: "10px 16px", background: "#0a0a18", border: "1px solid #141428", borderRadius: 10, maxWidth: 380 }}>
          <div style={{ fontSize: 10.5, color: "#555", lineHeight: 1.7 }}>
            <span style={{ color: "#4cba7a", fontWeight: 700 }}>Tip:</span> Click ⚙️ in the top-right to add API keys. Start with Groq — it's free and instant.
          </div>
        </div>
      </div>
    ) : (
      <>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "18px 16px 0" }}>
          {convo.map((msg, i) => (
            <div key={i} className="fade" style={{ marginBottom: 16, display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
              {msg.role === "assistant" && (
                <div style={{ width: 28, height: 28, borderRadius: 7, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, marginRight: 8, marginTop: 2, background: `${agent.color}20`, border: `1px solid ${agent.color}40` }}>{agent.emoji}</div>
              )}
              <div style={{
                maxWidth: "76%", padding: "11px 14px", fontSize: 13, lineHeight: 1.7,
                borderRadius: msg.role === "user" ? "13px 13px 3px 13px" : "3px 13px 13px 13px",
                background: msg.role === "user" ? `${agent.color}1e` : "#0e0e1c",
                border: `1px solid ${msg.role === "user" ? agent.color + "40" : "#1a1a2e"}`,
                color: "#ccc", whiteSpace: "pre-wrap",
              }}>
                {msg.role === "assistant" ? renderText(msg.content) : msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, background: `${agent.color}20`, border: `1px solid ${agent.color}40` }}>{agent.emoji}</div>
              <div style={{ background: "#0e0e1c", border: "1px solid #1a1a2e", borderRadius: "3px 13px 13px 13px", padding: "12px 16px" }}>
                <div style={{ display: "flex", gap: 5 }}>
                  {[0,1,2].map((n) => <div key={n} style={{ width: 6, height: 6, borderRadius: "50%", background: agent.color, animation: "blink 1.2s ease infinite", animationDelay: `${n * 0.2}s` }} />)}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} style={{ height: 12 }} />
        </div>

        {/* Quick Prompts */}
        {convo.length <= 1 && (
          <div style={{ padding: "10px 16px 0", display: "flex", gap: 7, flexWrap: "wrap" }}>
            {agent.quickPrompts.map((qp, i) => (
              <button key={i} className="qp" onClick={() => send(qp)} style={{
                background: `${agent.color}16`, border: `1px solid ${agent.color}38`,
                color: agent.accent, padding: "6px 12px", borderRadius: 20, cursor: "pointer",
                fontSize: 11.5, transition: "all 0.15s", fontFamily: "inherit",
              }}>{qp}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ padding: "12px 16px 16px", flexShrink: 0 }}>
          <div style={{ display: "flex", gap: 8, background: "#0c0c1a", border: `1px solid ${agent.color}45`, borderRadius: 12, padding: "9px 11px" }}>
            <textarea ref={textareaRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey}
              placeholder={`Ask your ${agent.title} anything about TapWhite...`} rows={1}
              style={{ flex: 1, background: "none", border: "none", color: "#ddd", fontSize: 13, lineHeight: 1.6, fontFamily: "inherit", minHeight: 22, maxHeight: 130, overflowY: "auto", paddingTop: 1 }}
            />
            <button className="ibtn" onClick={() => send()} disabled={loading || !input.trim()} style={{
              background: loading || !input.trim() ? "#1a1a2a" : agent.color, border: "none",
              borderRadius: 8, width: 34, height: 34, flexShrink: 0, alignSelf: "flex-end",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 17, color: loading || !input.trim() ? "#2a2a3a" : "#000", transition: "all 0.15s",
            }}>↑</button>
          </div>
          <div style={{ fontSize: 9.5, color: "#222", textAlign: "center", marginTop: 6 }}>
            Enter to send · Shift+Enter for new line · Running on {model?.label} ({model?.provider})
          </div>
        </div>
      </>
    )}
  </div>
</div>
```

);
}
