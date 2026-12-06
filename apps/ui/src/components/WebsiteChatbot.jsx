import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Bot, LoaderCircle, ExternalLink } from "lucide-react";
import { API_BASE_URL } from "../lib/api.js";

const QUICK_PROMPTS = ["What does Nexus Core do?", "Explore your AI agents", "How can I get started?"];

export default function WebsiteChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading, open]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  async function sendMessage(value = input) {
    const content = value.trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/chat/widget/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12) }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The assistant could not respond. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: data.answer }]);
    } catch (err) {
      setError(err.message || "Connection problem. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-[100] font-sans" aria-label="Nexus Core AI assistant">
      {open && (
        <section className="mb-3 flex h-[min(620px,calc(100dvh-110px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-cyan-400/20 bg-slate-950 text-white shadow-2xl shadow-cyan-950/40">
          <header className="flex items-center justify-between bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950 px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/15 text-cyan-300"><Bot size={22} /></div>
              <div><div className="font-semibold">Nexus AI Assistant</div><div className="mt-0.5 text-xs text-emerald-300">Online · Gemini + OpenAI</div></div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-lg p-2 text-slate-300 hover:bg-white/10"><X size={19} /></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-950 p-4">
            <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-white/10 bg-slate-900 px-3.5 py-3 text-sm leading-relaxed text-slate-200">Hi! I’m the Nexus Core assistant. Ask me about our AI agents, workflow automation, products or getting started.</div>
            {messages.map((message, index) => (
              <div key={`${index}-${message.role}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-3 text-sm leading-relaxed ${message.role === "user" ? "rounded-tr-sm bg-cyan-500 text-slate-950" : "rounded-tl-sm border border-white/10 bg-slate-900 text-slate-200"}`}>{message.content}</div>
              </div>
            ))}
            {messages.length === 0 && <div className="space-y-2 pt-1">{QUICK_PROMPTS.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)} className="block w-full rounded-xl border border-cyan-400/20 px-3 py-2 text-left text-xs text-cyan-200 transition hover:bg-cyan-400/10">{prompt}</button>)}</div>}
            {loading && <div className="flex items-center gap-2 text-xs text-slate-400"><LoaderCircle className="animate-spin" size={15} /> Thinking…</div>}
            {error && <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-200">{error}</div>}
            <div ref={endRef} />
          </div>
          <div className="border-t border-white/10 bg-slate-900/90 p-3">
            <form onSubmit={(event) => { event.preventDefault(); sendMessage(); }} className="flex items-center gap-2">
              <input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} maxLength={3000} placeholder="Ask Nexus anything…" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/60" />
              <button type="submit" disabled={!input.trim() || loading} aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cyan-400 text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"><Send size={17} /></button>
            </form>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500"><span>Need a person?</span><div className="flex gap-3"><a href="https://wa.me/254720377373" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-emerald-300 hover:underline">WhatsApp <ExternalLink size={10} /></a><a href="mailto:admin@nexusthecore.com" className="text-cyan-300 hover:underline">Email</a></div></div>
          </div>
        </section>
      )}
      <button onClick={() => setOpen((value) => !value)} aria-label={open ? "Close Nexus AI chat" : "Chat with Nexus AI"} className="ml-auto flex h-14 w-14 items-center justify-center rounded-full border border-cyan-200/30 bg-gradient-to-br from-cyan-400 to-blue-600 text-white shadow-xl shadow-cyan-900/40 transition hover:scale-105">
        {open ? <X size={24} /> : <MessageCircle size={25} />}
        {!open && <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-full border-2 border-slate-950 bg-emerald-400" />}
      </button>
    </div>
  );
}
