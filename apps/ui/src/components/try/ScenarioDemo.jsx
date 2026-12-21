import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Pencil, Send, ShieldAlert } from "lucide-react";
import { nextDemoAgent } from "./demoData.js";

/** One approval-queue simulator used for every agent. Sample data only: nothing is sent, stored or requires an account. */
export default function ScenarioDemo({ agent, signedIn = false, onApprove }) {
  const [activeId, setActiveId] = useState(agent.scenarios[0].id);
  const [drafts, setDrafts] = useState({});
  const [editing, setEditing] = useState(false);
  const [sent, setSent] = useState({});
  const s = agent.scenarios.find((x) => x.id === activeId) || agent.scenarios[0];
  const text = drafts[s.id] ?? s.draft;
  const done = sent[s.id];
  const approvals = Object.keys(sent).length;
  const next = nextDemoAgent(agent.key);
  const pick = (id) => { setActiveId(id); setEditing(false); };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b192a]">
      <div className="grid md:grid-cols-[250px_1fr]">
        <ul className="border-b border-white/10 md:border-b-0 md:border-r" aria-label="Sample inbox">
          {agent.scenarios.map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => pick(x.id)} aria-pressed={x.id === s.id}
                className={`w-full px-4 py-3 text-left text-sm transition hover:bg-white/5 ${x.id === s.id ? "bg-cyan-400/10" : ""}`}>
                <span className="flex items-center justify-between gap-2 text-xs text-slate-400"><span>{x.from}</span>{sent[x.id] && <Check size={13} className="text-emerald-300" />}</span>
                <span className="mt-0.5 block truncate text-slate-200">{x.text}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="space-y-4 p-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500">{s.channel} · {s.from}</p>
            <p className="mt-1 rounded-xl bg-white/[0.05] px-4 py-3 text-sm text-slate-100">{s.text}</p>
          </div>
          <div className="flex flex-wrap gap-2">{s.chips.map((c) => <span key={c} className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-2.5 py-1 text-[11px] text-cyan-100">{c}</span>)}</div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-emerald-300">Drafted reply · waiting for you</p>
            {editing ? (
              <textarea value={text} onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })} rows={4} aria-label="Edit draft"
                className="mt-1 w-full rounded-xl border border-cyan-300/30 bg-[#07111f] p-3 text-sm text-white outline-none focus:border-cyan-300" />
            ) : <p className="mt-1 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] px-4 py-3 text-sm text-slate-100">{text}</p>}
          </div>
          {s.risk === "high" && <p className="flex items-start gap-2 text-xs text-amber-200"><ShieldAlert size={14} className="mt-0.5 shrink-0" />{s.riskNote}</p>}
          {done ? (
            <p role="status" className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">Approved. In a real workspace this would go out on {s.channel}. Nothing was sent in this demo.</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => { setSent({ ...sent, [s.id]: true }); setEditing(false); onApprove?.(); }} className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-black uppercase tracking-wider text-slate-950 hover:bg-cyan-300"><Send size={14} /> Approve &amp; send</button>
              <button type="button" onClick={() => setEditing((v) => !v)} className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/5"><Pencil size={14} /> {editing ? "Done editing" : "Edit draft"}</button>
            </div>
          )}
        </div>
      </div>
      <p className="border-t border-white/10 px-5 py-2 text-[11px] text-slate-500">Sample conversations. No signup, nothing sent, nothing stored.</p>
      {approvals > 0 && (
        <div className="flex flex-col gap-3 border-t border-cyan-300/20 bg-cyan-300/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-100">{signedIn ? "That took one click. Connect a channel below and real replies will wait for you the same way." : "That took one click. Create a free workspace to connect your own WhatsApp and email."}</p>
          <div className="flex flex-wrap gap-4 text-xs font-black uppercase tracking-wider">
            {!signedIn && <Link to={`/register?from=try&agent=${agent.key}`} className="inline-flex items-center gap-1.5 text-cyan-200 hover:text-white">Start free <ArrowRight size={13} /></Link>}
            <Link to={signedIn ? `/welcome?agent=${next.key}` : `/try/${next.key}`} className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white">Try {next.short} next <ArrowRight size={13} /></Link>
          </div>
        </div>
      )}
    </div>
  );
}
