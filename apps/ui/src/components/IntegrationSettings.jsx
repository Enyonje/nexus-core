import React, { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../lib/api";
import {
  Plug,
  Plus,
  Copy,
  Check,
  Trash2,
  ShieldCheck,
  KeyRound,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

const PRODUCT_PRESETS = [
  {
    name: "LeadRescue AI",
    role: "Inbound recovery",
    desc: "Missed WhatsApp & email enquiry tracking and follow-up drafts",
    badge: "Inbound",
  },
  {
    name: "Sales Assistant AI",
    role: "Outbound & pipeline",
    desc: "Lead scoring, outreach drafting, and qualification milestones",
    badge: "Pipeline",
  },
  {
    name: "SupportOps",
    role: "Ticket operations",
    desc: "Support queue triage, reply drafts, and SLA escalations",
    badge: "Support",
  },
  {
    name: "SocialOps",
    role: "Social & growth",
    desc: "Scheduled posts, comment/DM drafts, and channel activity",
    badge: "Social",
  },
  {
    name: "FlowOps",
    role: "Cross-agent workflows",
    desc: "Webhook triggers, multi-step pipelines, and approval events",
    badge: "Workflows",
  },
];

const prettyDate = (value) => (value ? new Date(value).toLocaleString() : "Never");

export default function IntegrationSettings() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [newToken, setNewToken] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch("/integrations");
      setItems(result.integrations || []);
    } catch (err) {
      setError(err.message || "Unable to load integrations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const result = await apiFetch("/integrations", {
        method: "POST",
        body: { name: name.trim() },
      });
      if (result.integration) {
        setItems((current) => [result.integration, ...current]);
      } else {
        await load();
      }
      setNewToken(result.token || "");
      setName("");
      setCopied(false);
      setCopiedEnv(false);
    } catch (err) {
      setError(err.message || "Could not create integration.");
    } finally {
      setSaving(false);
    }
  };

  const revoke = async (item) => {
    if (
      !window.confirm(
        `Revoke access for ${item.name}? Connected apps using this key will stop syncing.`
      )
    ) {
      return;
    }
    setError("");
    try {
      await apiFetch(`/integrations/${item.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message || "Could not revoke integration.");
    }
  };

  const copyToken = async () => {
    if (!newToken) return;
    await navigator.clipboard.writeText(newToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const envSnippet = newToken ? `NEXUS_INTEGRATION_KEY=${newToken}` : "";

  const copyEnv = async () => {
    if (!envSnippet) return;
    await navigator.clipboard.writeText(envSnippet);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2000);
  };

  const activeCount = items.filter((x) => !x.revokedAt).length;

  return (
    <div className="mx-auto max-w-5xl space-y-7 text-slate-100">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
            <Plug size={13} /> Connected Ecosystem · Safe Autonomy
          </div>
          <h1 className="text-3xl font-black tracking-tight">
            Product integrations
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Connect purchased or standalone Nexus Core products—including{" "}
            <strong className="text-slate-200">LeadRescue AI</strong>,{" "}
            <strong className="text-slate-200">Sales Assistant AI</strong>,{" "}
            <strong className="text-slate-200">SupportOps</strong>,{" "}
            <strong className="text-slate-200">SocialOps</strong>, and{" "}
            <strong className="text-slate-200">FlowOps</strong>—using scoped
            workspace keys.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2 text-xs font-bold text-slate-300 hover:bg-white/5"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Create Key + Suite Reference */}
      <div className="grid gap-5 lg:grid-cols-[1.05fr_1.15fr]">
        <form
          onSubmit={create}
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300">
              <Plus size={19} />
            </span>
            <div>
              <h2 className="font-bold">Connect a product</h2>
              <p className="text-xs text-slate-500">
                Pick a Nexus Core product or enter a custom integration name.
              </p>
            </div>
          </div>

          {/* Quick product presets */}
          <div className="mb-4 flex flex-wrap gap-1.5">
            {PRODUCT_PRESETS.map((preset) => {
              const selected =
                name.trim().toLowerCase() === preset.name.toLowerCase();
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setName(preset.name)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${selected
                    ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                    : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white"
                    }`}
                >
                  {preset.name}
                </button>
              );
            })}
          </div>

          <label
            className="mb-2 block text-xs font-semibold text-slate-300"
            htmlFor="integration-name"
          >
            Integration or product name
          </label>
          <input
            id="integration-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            placeholder="e.g. LeadRescue AI"
            className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400/50"
          />

          <button
            type="submit"
            disabled={saving || name.trim().length < 2}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-xs font-black text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Generating key…" : "Generate integration key"}
            <KeyRound size={14} />
          </button>

          <div className="mt-4 flex gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-3 text-[11px] leading-5 text-emerald-100/80">
            <ShieldCheck
              size={15}
              className="mt-0.5 shrink-0 text-emerald-300"
            />
            <span>
              Keys are hashed at rest and shown once. Store them in server
              environment variables—never in client/browser code.
            </span>
          </div>
        </form>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <h2 className="font-bold">Scoped access boundaries</h2>
          <p className="mt-1 text-xs text-slate-500">
            Each key is scoped to this workspace and can report activity events
            without exposing unrelated product databases.
          </p>

          <div className="mt-4 space-y-2.5">
            {PRODUCT_PRESETS.map((app) => (
              <div
                key={app.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-black/15 p-3"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{app.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{app.desc}</p>
                </div>
                <span className="shrink-0 rounded-lg bg-white/[0.05] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-cyan-200">
                  {app.badge}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-200"
        >
          <AlertCircle size={15} />
          {error}
        </div>
      )}

      {/* One-time Secret + .env Snippet */}
      {newToken && (
        <section className="rounded-2xl border border-amber-300/25 bg-amber-300/[0.06] p-5 space-y-4">
          <div>
            <h2 className="font-bold text-amber-100">
              Copy your integration key now
            </h2>
            <p className="mt-1 text-xs text-amber-100/75">
              This secret will not be shown again. Paste it into your connected
              service&apos;s server environment configuration.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <code className="min-w-0 flex-1 break-all rounded-xl border border-white/10 bg-black/35 p-3 text-xs text-emerald-200">
              {newToken}
            </code>
            <button
              type="button"
              onClick={copyToken}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-4 py-3 text-xs font-black text-slate-950 hover:bg-amber-200"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}{" "}
              {copied ? "Copied" : "Copy key"}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-3.5 py-2.5">
            <code className="text-[11px] text-slate-300 break-all">
              {envSnippet}
            </code>
            <button
              type="button"
              onClick={copyEnv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/5"
            >
              {copiedEnv ? <Check size={13} /> : <Copy size={13} />}{" "}
              {copiedEnv ? "Copied .env line" : "Copy .env line"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNewToken("")}
            className="text-[11px] font-bold text-slate-400 underline hover:text-slate-200"
          >
            I&apos;ve saved the key — dismiss
          </button>
        </section>
      )}

      {/* Existing Keys */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <div>
            <h2 className="font-bold">Workspace integrations</h2>
            <p className="mt-1 text-xs text-slate-500">
              Credentials are isolated to the current workspace.
            </p>
          </div>
          <span className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-bold text-slate-300">
            {activeCount} active
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Loading integrations…
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <Plug className="mx-auto mb-3 text-slate-600" size={25} />
            <p className="text-sm font-semibold text-slate-300">
              No integrations yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Select a product preset or enter a name above to generate a key.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-white">{item.name}</p>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[9px] font-bold uppercase ${item.revokedAt
                        ? "bg-rose-400/10 text-rose-300"
                        : "bg-emerald-400/10 text-emerald-300"
                        }`}
                    >
                      {item.revokedAt ? "Revoked" : "Active"}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-slate-500">
                    {item.tokenPrefix}••••••••
                  </p>
                  <p className="mt-1 text-[10px] text-slate-600">
                    Created {prettyDate(item.createdAt)} · Last used{" "}
                    {prettyDate(item.lastUsedAt)}
                  </p>
                </div>
                {!item.revokedAt && (
                  <button
                    type="button"
                    onClick={() => revoke(item)}
                    className="inline-flex items-center gap-2 rounded-lg border border-rose-400/20 px-3 py-2 text-[10px] font-bold text-rose-300 hover:bg-rose-400/10"
                  >
                    <Trash2 size={13} /> Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}