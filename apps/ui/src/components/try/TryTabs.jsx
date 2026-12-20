import { Link } from "react-router-dom";
import ScenarioDemo from "./ScenarioDemo.jsx";
import { DEMO_AGENTS, getDemoAgent } from "./demoData.js";

/** Tabbed live scenarios for all four agents. Used on the homepage and on /try. */
export default function TryTabs({ activeKey, onChange }) {
  const agent = getDemoAgent(activeKey);
  const App = agent.app;
  return (
    <div>
      <div role="tablist" aria-label="Choose an agent" className="mb-5 flex flex-wrap gap-2">
        {DEMO_AGENTS.map((a) => (
          <button key={a.key} role="tab" type="button" aria-selected={a.key === agent.key} onClick={() => onChange(a.key)}
            className={`rounded-full border px-4 py-2 text-xs font-black uppercase tracking-wider transition ${a.key === agent.key ? "border-cyan-300 bg-cyan-300 text-slate-950" : "border-white/15 text-slate-300 hover:bg-white/5"}`}>{a.short}</button>
        ))}
      </div>
      <div className="mb-5 grid gap-3 md:grid-cols-2">
        <p className="rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-4 text-sm text-slate-200"><b className="text-rose-200">Before: </b>{agent.before}</p>
        <p className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] p-4 text-sm text-slate-200"><b className="text-emerald-200">After: </b>{agent.after}</p>
      </div>
      <ScenarioDemo key={agent.key} agent={agent} />
      <p className="mt-4 text-xs text-slate-400">
        {App.to ? <Link to={App.to} className="font-bold text-cyan-300 hover:text-cyan-200">{App.label} →</Link> : <a href={App.href} className="font-bold text-cyan-300 hover:text-cyan-200">{App.label} →</a>}
      </p>
    </div>
  );
}
