import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import ScenarioDemo from "./try/ScenarioDemo.jsx";
import { DEMO_AGENTS, getDemoAgent } from "./try/demoData.js";

export const WELCOME_KEY = "nexus_welcome_done";
export const welcomeDone = () => { try { return Boolean(localStorage.getItem(WELCOME_KEY)); } catch { return true; } };
const markDone = () => { try { localStorage.setItem(WELCOME_KEY, "1"); } catch { /* storage unavailable */ } };

// Where "connect your channel" really goes for each agent.
const CONNECT = {
  leadrescue: { label: "Connect WhatsApp or email", to: "/integrations" },
  "sales-assistant": { label: "Connect your lead sources", to: "/integrations" },
  "support-ops": { label: "Open SupportOps and connect your inbox", to: "/supportops", note: "SupportOps has its own sign-in today." },
  socialops: { label: "Open SocialOps and connect your accounts", href: "https://socialops.nexusthecore.com", note: "SocialOps has its own sign-in today." },
};

export default function WelcomePage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const agent = getDemoAgent(params.get("agent") || "leadrescue");
  const [tried, setTried] = useState(false);
  const [connected, setConnected] = useState(false);
  const connect = CONNECT[agent.key];
  const finish = () => { markDone(); navigate("/dashboard"); };
  const steps = [["Choose your first agent", true], ["Approve a sample reply", tried], [connect.label, connected]];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#06101e] px-4 py-8 text-slate-300 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <p className="text-[10px] font-black uppercase tracking-[.24em] text-cyan-300">Welcome to Nexus Core</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Let's get your first customer reply approved.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Three short steps. You can leave at any time, and everything else in your workspace will still be there.</p>
        </header>

        <ol className="grid gap-2 sm:grid-cols-3" aria-label="Setup progress">
          {steps.map(([label, done], i) => (
            <li key={label} className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold ${done ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100" : "border-white/10 bg-white/[0.03] text-slate-300"}`}>
              {done ? <CheckCircle2 size={15} /> : <Circle size={15} />}<span>{i + 1}. {label}</span>
            </li>
          ))}
        </ol>

        <section aria-labelledby="pick">
          <h2 id="pick" className="mb-3 text-sm font-black uppercase tracking-wider text-white">1. What do you want help with first?</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {DEMO_AGENTS.map((a) => (
              <button key={a.key} type="button" aria-pressed={a.key === agent.key} onClick={() => { setParams({ agent: a.key }); setTried(false); setConnected(false); }}
                className={`rounded-xl border p-4 text-left transition ${a.key === agent.key ? "border-cyan-300 bg-cyan-300/10" : "border-white/10 hover:bg-white/5"}`}>
                <span className="block text-sm font-black text-white">{a.name}</span><span className="mt-1 block text-xs text-slate-400">{a.job}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="see">
          <h2 id="see" className="mb-3 text-sm font-black uppercase tracking-wider text-white">2. See how it works</h2>
          <ScenarioDemo key={agent.key} agent={agent} signedIn onApprove={() => setTried(true)} />
        </section>

        <section aria-labelledby="connect" className="rounded-2xl border border-white/10 bg-[#0b1728] p-5">
          <h2 id="connect" className="text-sm font-black uppercase tracking-wider text-white">3. Connect it to your business</h2>
          <p className="mt-1 text-sm text-slate-400">Until you connect a channel, nothing is sent. Every real reply still waits for your approval.</p>
          {connect.note && <p className="mt-1 text-xs text-amber-200">{connect.note}</p>}
          {connect.to
            ? <Link to={connect.to} onClick={() => setConnected(true)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-black uppercase tracking-wider text-slate-950 hover:bg-cyan-300">{connect.label} <ArrowRight size={14} /></Link>
            : <a href={connect.href} onClick={() => setConnected(true)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-black uppercase tracking-wider text-slate-950 hover:bg-cyan-300">{connect.label} <ArrowRight size={14} /></a>}
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs">
          <button type="button" onClick={finish} className="font-black uppercase tracking-wider text-cyan-300 hover:text-cyan-200">Go to my workspace →</button>
          <span className="text-slate-500">Advanced users: custom pipelines live under <b className="text-slate-300">Automations</b> in the sidebar.</span>
        </footer>
      </div>
    </main>
  );
}
