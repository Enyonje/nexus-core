import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";
import { DEMO_AGENTS } from "./try/demoData.js";
import { AGENTS } from "../agents/index.js";

const STEPS = [["Prepare", "The agent reads the message and drafts a reply."], ["Approve", "You approve, edit or reject it. High-value or sensitive replies are always held for you."], ["Send", "Only approved replies go out, on the channel the customer used."]];

export default function AgentsShowcase() {
  const has = (slug) => AGENTS.some((a) => a.slug === slug);
  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-14 text-white md:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-[10px] font-black uppercase tracking-[.24em] text-cyan-300">Four agents · one approval flow</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-black tracking-tight md:text-5xl">Agents that prepare the work. You stay in control.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">Every agent follows the same three steps, so once you have tried one you already know how the rest work.</p>
        <ol className="mt-8 grid gap-3 md:grid-cols-3">{STEPS.map(([t, d], i) => <li key={t} className="rounded-2xl border border-white/10 bg-[#0b192a] p-5"><span className="text-xs font-black text-cyan-300">0{i + 1}</span><h2 className="mt-1 text-lg font-black">{t}</h2><p className="mt-1 text-sm text-slate-400">{d}</p></li>)}</ol>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {DEMO_AGENTS.map((a) => (
            <article key={a.key} className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b192a] p-6">
              <div>
                <h2 className="text-xl font-black">{a.name}</h2>
                <p className="mt-1 text-sm text-slate-300">{a.job}</p>
                <p className="mt-4 text-sm text-slate-400"><b className="text-rose-200">Before: </b>{a.before}</p>
                <p className="mt-2 text-sm text-slate-400"><b className="text-emerald-200">After: </b>{a.after}</p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <Link to={`/try/${a.key}`} className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-black uppercase tracking-wider text-slate-950 hover:bg-cyan-300"><Play size={13} /> Try it live</Link>
                {has(a.key) && <Link to={`/agents/${a.key}`} className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-cyan-300 hover:text-cyan-200">Details <ArrowRight size={13} /></Link>}
              </div>
            </article>
          ))}
        </div>
        <p className="mt-10 text-sm text-slate-400">Looking for customs compliance or a custom agent build? <Link to="/enterprise" className="font-bold text-cyan-300 hover:text-cyan-200">See enterprise and custom builds →</Link></p>
      </div>
    </main>
  );
}
