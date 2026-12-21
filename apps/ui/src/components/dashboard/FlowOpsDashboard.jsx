import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { welcomeDone } from "../WelcomePage.jsx";
import {
  Activity, ArrowRight, Bot, CheckCircle2, CircleAlert, Clock3,
  GitBranch, Layers3, Play, Radio, RefreshCw, Target, Workflow, Zap,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

const statusTone = {
  running: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
  completed: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  succeeded: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  failed: "border-rose-400/30 bg-rose-400/10 text-rose-300",
  awaiting_approval: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  paused: "border-amber-400/30 bg-amber-400/10 text-amber-300",
};

const getStatus = (item) => String(item?.status ?? item?.execution?.status ?? "pending").toLowerCase();
const getId = (item) => item?.id ?? item?.execution?.id;
const getTitle = (item) => item?.name ?? item?.title ?? item?.goal_type ?? item?.execution?.goal_type ?? "FlowOps pipeline";
const getDate = (value) => value ? new Date(value).toLocaleString() : "Not started";
const unwrap = (value, key) => Array.isArray(value) ? value : Array.isArray(value?.[key]) ? value[key] : Array.isArray(value?.data) ? value.data : [];

function Metric({ label, value, detail, icon: Icon, accent = "cyan" }) {
  const accents = {
    cyan: "text-cyan-300 bg-cyan-400/10 border-cyan-400/20",
    green: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
    amber: "text-amber-300 bg-amber-400/10 border-amber-400/20",
    violet: "text-violet-300 bg-violet-400/10 border-violet-400/20",
  };
  return <div className="rounded-2xl border border-white/[0.08] bg-[#0b1728] p-5">
    <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-400">{label}</span><span className={`rounded-xl border p-2 ${accents[accent]}`}><Icon size={17}/></span></div>
    <div className="mt-4 text-3xl font-bold tracking-tight text-white">{value}</div>
    <p className="mt-1 text-xs text-slate-500">{detail}</p>
  </div>;
}

function SectionHeader({ eyebrow, title, href, action = "View all" }) {
  return <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-400">{eyebrow}</p><h2 className="mt-1 text-lg font-bold text-white">{title}</h2></div><Link to={href} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-cyan-300">{action}<ArrowRight size={14}/></Link></div>;
}

export default function FlowOpsDashboard() {
  const [goals, setGoals] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [goalResult, executionResult] = await Promise.allSettled([
        apiFetch("/goals"), apiFetch("/executions"),
      ]);
      if (goalResult.status === "fulfilled") setGoals(unwrap(goalResult.value, "goals"));
      else setGoals([]);
      if (executionResult.status === "fulfilled" && !executionResult.value?.requiresSubscription) {
        setExecutions(unwrap(executionResult.value, "executions"));
      } else setExecutions([]);
      if (goalResult.status === "rejected" && executionResult.status === "rejected") {
        throw goalResult.reason || executionResult.reason;
      }
    } catch (err) {
      setError(err?.message || "Unable to load FlowOps workspace data.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const stats = useMemo(() => {
    const states = executions.map(getStatus);
    return {
      running: states.filter((s) => s === "running").length,
      completed: states.filter((s) => ["completed", "succeeded", "success"].includes(s)).length,
      attention: states.filter((s) => ["failed", "awaiting_approval", "paused"].includes(s)).length,
    };
  }, [executions]);

  const recentGoals = goals.slice(0, 5);
  const recentExecutions = executions.slice(0, 6);
  const streamExecution = executions.find((item) => getId(item) && ["running", "awaiting_approval", "paused"].includes(getStatus(item))) || executions.find((item) => getId(item));

  return <main className="min-h-[calc(100vh-4rem)] bg-[#06101e] px-4 py-6 text-slate-300 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl space-y-7">
      {!welcomeDone() && <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-300/25 bg-cyan-300/10 px-5 py-4 text-sm text-cyan-50"><span>New here? The setup guide gets your first agent working in a few minutes.</span><Link to="/welcome" className="font-black uppercase tracking-wider text-cyan-200 hover:text-white">Open the setup guide →</Link></div>}
      <header className="relative overflow-hidden rounded-3xl border border-cyan-400/15 bg-gradient-to-br from-[#10243a] via-[#0b192b] to-[#10152a] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl"/>
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl"><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[.18em] text-cyan-200"><Workflow size={13}/> Nexus Core · FlowOps</div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Workspace overview</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">See what your agents are doing and what needs your attention. Custom pipelines (FlowOps) live here too.</p>
          </div>
          <div className="flex flex-wrap gap-2"><button onClick={refresh} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-slate-200 hover:bg-white/[0.08] disabled:opacity-50"><RefreshCw size={14} className={loading ? "animate-spin" : ""}/> Refresh</button><Link to="/goals" className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-xs font-bold text-slate-950 transition hover:bg-cyan-200"><Target size={15}/> Create a goal</Link></div>
        </div>
        <div className="relative mt-7 grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-4 sm:grid-cols-4">
          {[{label:"Goals & pipelines",href:"/goals",icon:Target},{label:"Execution history",href:"/executions",icon:Play},{label:"Live streams",href:streamExecution ? `/executions/${getId(streamExecution)}/stream` : "/executions",icon:Radio},{label:"Integrations",href:"/integrations",icon:Layers3}].map(({label,href,icon:Icon})=><Link key={label} to={href} className="flex items-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.06] hover:text-white"><Icon size={15} className="text-cyan-300"/>{label}<ArrowRight size={12} className="ml-auto text-slate-600"/></Link>)}
        </div>
      </header>

      {error && <div className="flex items-center justify-between gap-4 rounded-xl border border-rose-400/20 bg-rose-400/5 p-4 text-sm text-rose-200"><span>{error}</span><button onClick={refresh} className="text-xs font-bold underline">Retry</button></div>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Configured goals" value={loading ? "—" : goals.length} detail="Pipelines in this workspace" icon={Target}/>
        <Metric label="Active executions" value={loading ? "—" : stats.running} detail="Currently running workflows" icon={Zap} accent="green"/>
        <Metric label="Completed runs" value={loading ? "—" : stats.completed} detail="Successful execution history" icon={CheckCircle2} accent="violet"/>
        <Metric label="Needs attention" value={loading ? "—" : stats.attention} detail="Failed, paused or awaiting approval" icon={CircleAlert} accent="amber"/>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0b1728] p-5 sm:p-6">
          <SectionHeader eyebrow="Pipeline builder" title="Goals & pipelines" href="/goals" action="Manage goals"/>
          {loading ? <div className="py-10 text-center text-xs text-slate-500">Loading pipelines…</div> : recentGoals.length ? <div className="divide-y divide-white/[0.06]">{recentGoals.map((goal)=><div key={goal.id} className="flex items-center gap-3 py-3"><span className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-2.5 text-cyan-300"><GitBranch size={16}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-100">{getTitle(goal)}</p><p className="mt-1 truncate text-[11px] text-slate-500">{goal.goal_type || goal.description || `Created ${getDate(goal.created_at || goal.createdAt)}`}</p></div><span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusTone[getStatus(goal)] || "border-white/10 bg-white/[0.04] text-slate-400"}`}>{getStatus(goal).replaceAll("_", " ")}</span></div>)}</div> : <div className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center"><Target className="mx-auto text-slate-600" size={24}/><p className="mt-3 text-sm font-semibold text-slate-300">No pipelines yet</p><p className="mt-1 text-xs text-slate-500">Create a goal and let FlowOps turn it into an executable pipeline.</p><Link to="/goals" className="mt-4 inline-flex rounded-lg bg-cyan-300 px-4 py-2 text-xs font-bold text-slate-950">Build first pipeline</Link></div>}
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0b1728] p-5 sm:p-6">
          <SectionHeader eyebrow="Runtime" title="Execution monitor" href="/executions" action="Open executions"/>
          {loading ? <div className="py-10 text-center text-xs text-slate-500">Loading executions…</div> : recentExecutions.length ? <div className="space-y-2">{recentExecutions.map((run)=><div key={getId(run)} className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3"><span className="rounded-xl bg-slate-800 p-2 text-cyan-300"><Activity size={15}/></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-100">{getTitle(run)}</p><p className="mt-1 text-[10px] text-slate-500">{getDate(run.started_at || run.created_at || run.execution?.started_at)}</p></div><span className={`rounded-full border px-2 py-1 text-[9px] font-bold uppercase ${statusTone[getStatus(run)] || "border-white/10 bg-white/[0.04] text-slate-400"}`}>{getStatus(run).replaceAll("_", " ")}</span></div>)}</div> : <div className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center"><Play className="mx-auto text-slate-600" size={24}/><p className="mt-3 text-sm font-semibold text-slate-300">No executions yet</p><p className="mt-1 text-xs text-slate-500">Your pipeline runs and their outcomes will appear here.</p></div>}
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#0b1728] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-cyan-400">Observability</p><h2 className="mt-1 text-lg font-bold text-white">Execution streams</h2><p className="mt-1 text-xs text-slate-500">Inspect live events, step progress, approvals, warnings and failures.</p></div>{streamExecution && <Link to={`/executions/${getId(streamExecution)}/stream`} className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/10 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-400/15"><Radio size={14}/> Open live stream <ArrowRight size={13}/></Link>}</div>
        <div className="mt-5 grid gap-3 md:grid-cols-3"><div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"><Radio size={17} className="text-emerald-300"/><p className="mt-3 text-sm font-semibold text-slate-200">Live event feed</p><p className="mt-1 text-xs leading-5 text-slate-500">Follow execution lifecycle and step-level events in real time.</p></div><div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"><Clock3 size={17} className="text-cyan-300"/><p className="mt-3 text-sm font-semibold text-slate-200">Trace history</p><p className="mt-1 text-xs leading-5 text-slate-500">Review execution logs and audit records for each run.</p></div><div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"><Bot size={17} className="text-violet-300"/><p className="mt-3 text-sm font-semibold text-slate-200">Human oversight</p><p className="mt-1 text-xs leading-5 text-slate-500">Track approval requests and intervene when a workflow needs attention.</p></div></div>
        {!streamExecution && !loading && <p className="mt-4 text-xs text-slate-500">A stream becomes available after the first execution is created.</p>}
      </section>
    </div>
  </main>;
}
