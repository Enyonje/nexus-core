import { useEffect, useState, useMemo, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { formatDate } from "../lib/utils";
import SubscriptionGuard from "./SubscriptionGuard";
import { useToast } from "./ToastContext.jsx";

const getExecId = (exec) => exec?.id ?? exec?.execution?.id ?? null;
const getGoalType = (exec) =>
  exec?.goal_type ?? exec?.execution?.goal_type ?? "FlowOps Execution";
const getStartedAt = (exec) =>
  exec?.started_at ?? exec?.execution?.started_at ?? null;
const getStatus = (exec) =>
  String(exec?.status ?? exec?.execution?.status ?? "idle").toLowerCase();

function ExecutionListContent() {
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [runningId, setRunningId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { addToast } = useToast();

  const loadExecutions = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      setError(null);
      try {
        const data = await apiFetch("/executions");

        if (data?.requiresSubscription) {
          navigate("/upgrade", { replace: true });
          return;
        }

        if (Array.isArray(data)) {
          setExecutions(data);
        } else if (Array.isArray(data?.executions)) {
          setExecutions(data.executions);
        } else {
          setExecutions([]);
        }
      } catch (err) {
        setError(err?.message || "Unable to load execution runs");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!mounted) return;
      await loadExecutions();
    })();
    return () => {
      mounted = false;
    };
  }, [loadExecutions]);

  const runExecution = async (exec) => {
    const execId = getExecId(exec);
    if (!execId) {
      addToast("Execution ID missing — cannot start run", "error");
      return;
    }

    setRunningId(execId);
    try {
      await apiFetch(`/executions/${encodeURIComponent(execId)}/run`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      addToast("FlowOps run started", "success");
      await loadExecutions({ silent: true });
    } catch (err) {
      addToast(err?.message || "Failed to start execution", "error");
    } finally {
      setRunningId(null);
    }
  };

  const counts = useMemo(() => {
    const pendingApproval = executions.filter(
      (e) => getStatus(e) === "awaiting_approval"
    ).length;
    const running = executions.filter((e) => getStatus(e) === "running").length;
    const failed = executions.filter((e) => getStatus(e) === "failed").length;
    return { pendingApproval, running, failed };
  }, [executions]);

  const filteredExecutions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return executions.filter((exec) => {
      const st = getStatus(exec);
      const matchesStatus = statusFilter === "all" || st === statusFilter;
      const matchesQuery =
        !q ||
        `${getGoalType(exec)} ${getExecId(exec) || ""} ${st}`
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [executions, statusFilter, search]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center">
        <div className="relative w-14 h-14 mb-4">
          <div className="absolute inset-0 border-2 border-cyan-500/20 rounded-full" />
          <div className="absolute inset-0 border-t-2 border-cyan-400 rounded-full animate-spin" />
        </div>
        <p className="text-cyan-400 font-bold tracking-[0.25em] uppercase text-[10px]">
          Syncing FlowOps runs...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-rose-500/5 border border-rose-500/20 p-8 rounded-2xl text-center">
          <p className="text-rose-400 font-mono text-xs mb-3 uppercase tracking-widest">
            [TRACE_ERROR]
          </p>
          <p className="text-slate-300 text-sm mb-6">{error}</p>
          <button
            type="button"
            onClick={() => loadExecutions()}
            className="text-xs font-bold uppercase tracking-wider bg-rose-500 text-white px-5 py-2.5 rounded-xl hover:bg-rose-400 transition"
          >
            Retry connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 p-6 md:p-10 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-cyan-400">
              FlowOps · Safe Autonomy Runs
            </p>
            <h1 className="text-2xl font-bold text-white mt-1">Executions</h1>
            <p className="text-xs text-slate-400 mt-1">
              Inspect live workflow runs, approve pending steps, or trigger
              another execution.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadExecutions({ silent: true })}
              className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 transition"
            >
              Refresh
            </button>
            <Link
              to="/goals"
              className="px-4 py-2 text-xs font-bold rounded-lg bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition"
            >
              New FlowOps pipeline
            </Link>
          </div>
        </div>

        {/* Summary & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/50 border border-slate-800 rounded-xl p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {[
              ["all", `All (${executions.length})`],
              ["awaiting_approval", `Needs approval (${counts.pendingApproval})`],
              ["running", `Running (${counts.running})`],
              ["failed", `Failed (${counts.failed})`],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`px-3 py-1.5 rounded-lg font-semibold border transition ${statusFilter === key
                  ? "bg-cyan-500/15 text-cyan-300 border-cyan-400/40"
                  : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by workflow or trace ID..."
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 w-full md:w-64 focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* List */}
        {filteredExecutions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/20 p-12 text-center space-y-3">
            <p className="text-sm text-slate-400">
              {executions.length
                ? "No executions match your current filter."
                : "No FlowOps executions recorded yet."}
            </p>
            <Link
              to="/goals"
              className="inline-block px-4 py-2 text-xs font-bold rounded-lg bg-cyan-400 text-slate-950 hover:bg-cyan-300"
            >
              Create a pipeline in FlowOps
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {filteredExecutions.map((exec, idx) => {
              const execId = getExecId(exec);
              const startedAt = getStartedAt(exec);
              const st = getStatus(exec);
              const isBusy = runningId === execId;

              return (
                <li
                  key={execId || `exec-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 hover:border-slate-700 p-4 rounded-xl transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-semibold text-white truncate">
                        {getGoalType(exec)}
                      </span>
                      {execId && (
                        <span className="text-[11px] font-mono text-slate-500">
                          #{String(execId).slice(0, 8)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {startedAt ? formatDate(startedAt) : "Not started yet"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge status={st} />
                    <button
                      type="button"
                      onClick={() => runExecution(exec)}
                      disabled={isBusy || !execId}
                      className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider bg-cyan-400 text-slate-950 rounded-lg hover:bg-cyan-300 transition disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {isBusy ? "Starting..." : "Run"}
                    </button>
                    {execId && (
                      <Link
                        to={`/executions/${execId}`}
                        className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-lg border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
                      >
                        Inspect trace
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const key = String(status || "idle").toLowerCase();

  const styles = {
    running: "border-cyan-500/30 text-cyan-300 bg-cyan-500/10 animate-pulse",
    completed: "border-emerald-500/30 text-emerald-300 bg-emerald-500/10",
    failed: "border-rose-500/30 text-rose-300 bg-rose-500/10",
    awaiting_approval:
      "border-violet-500/35 text-violet-200 bg-violet-500/15",
    blocked: "border-amber-500/30 text-amber-300 bg-amber-500/10",
  };

  return (
    <span
      className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${styles[key] || "border-slate-700 text-slate-400 bg-slate-800/60"
        }`}
    >
      {key.replace("_", " ")}
    </span>
  );
}

export default function ExecutionList() {
  return (
    <SubscriptionGuard
      required={["pro", "enterprise"]}
      message="Pro or Enterprise subscription required"
      redirectTo="/upgrade"
      graceDays={7}
    >
      <ExecutionListContent />
    </SubscriptionGuard>
  );
}