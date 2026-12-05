import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import {
  ArrowUpRight,
  ArrowRight,
  Building2,
  TrendingUp,
  Headset,
  Workflow,
  Bot,
  Sparkles,
  Target,
  CheckCircle2,
  Circle,
  X,
  Store,
  Activity,
  Settings2,
  BriefcaseBusiness,
  Globe2,
  ShoppingBag,
  Stethoscope,
  Home,
  GraduationCap,
  MoreHorizontal,
  Zap,
  ShieldCheck,
  Calculator,
} from "lucide-react";

const PROFILE_KEY = "nexus_business_profile";

const INDUSTRIES = [
  { id: "agency", label: "Digital agency", icon: BriefcaseBusiness },
  { id: "professional-services", label: "Professional services", icon: Building2 },
  { id: "ecommerce", label: "E-commerce & retail", icon: ShoppingBag },
  { id: "real-estate", label: "Real estate", icon: Home },
  { id: "hospitality", label: "Hospitality", icon: Globe2 },
  { id: "financial-services", label: "Financial services", icon: ShieldCheck },
  { id: "healthcare", label: "Healthcare", icon: Stethoscope },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "other", label: "Other business", icon: MoreHorizontal },
];

const OBJECTIVES = [
  "Recover missed WhatsApp & email leads",
  "Qualify & follow up with prospects",
  "Resolve support tickets faster",
  "Keep social channels consistent",
  "Enforce human approvals before send",
  "Connect webhooks & workflows",
];

const AGENT_WORKSPACE_CARDS = [
  {
    id: "leadrescue",
    name: "LeadRescue AI",
    scope: "Inbound lead recovery · WhatsApp & Email",
    description:
      "Surface unanswered enquiries and prepare follow-up drafts for your approval before leads go cold.",
    path: "https://leadrescue.nexusthecore.com",
    external: true,
    cta: "Open LeadRescue",
    badge: "Inbound Recovery",
    icon: Target,
    accent: "text-amber-300",
    bg: "bg-amber-400/10",
    border: "border-amber-400/20",
  },
  {
    id: "sales-assistant",
    name: "Sales Assistant AI",
    scope: "Outbound prospecting & pipeline qualification",
    description:
      "Score incoming leads, draft structured outreach, and keep pipeline follow-ups moving.",
    path: "/agents",
    external: false,
    cta: "Configure Sales AI",
    badge: "Outbound & Pipeline",
    icon: Sparkles,
    accent: "text-cyan-300",
    bg: "bg-cyan-400/10",
    border: "border-cyan-400/20",
  },
  {
    id: "supportops",
    name: "SupportOps",
    scope: "Customer tickets, SLAs & escalations",
    description:
      "Triage customer issues, draft policy-safe replies, and escalate urgent threads with full visibility.",
    path: "/supportops",
    external: false,
    cta: "Open SupportOps",
    badge: "Customer Support",
    icon: Headset,
    accent: "text-emerald-300",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/20",
  },
  {
    id: "socialops",
    name: "SocialOps",
    scope: "Social publishing & comment/DM drafts",
    description:
      "Schedule consistent posts and prepare response drafts while holding final publish control.",
    path: "https://socialops.nexusthecore.com",
    external: true,
    cta: "Open SocialOps",
    badge: "Social & Growth",
    icon: TrendingUp,
    accent: "text-violet-300",
    bg: "bg-violet-400/10",
    border: "border-violet-400/20",
  },
];

function readProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
  } catch {
    return null;
  }
}

function AgentAction({ path, external, className, children }) {
  if (external || path.startsWith("http")) {
    return (
      <a href={path} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={path} className={className}>
      {children}
    </Link>
  );
}

function ProfileSetup({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    businessName: initial?.businessName || "",
    industry: initial?.industry || "agency",
    size: initial?.size || "2-5",
    goals: initial?.goals || [OBJECTIVES[0]],
    website: initial?.website || "",
  });

  const update = (key, value) => setForm((v) => ({ ...v, [key]: value }));
  const toggleGoal = (goal) =>
    update(
      "goals",
      form.goals.includes(goal)
        ? form.goals.filter((x) => x !== goal)
        : [...form.goals, goal]
    );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ ...form, updatedAt: new Date().toISOString() });
        }}
        className="my-8 w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0b192b] p-6 shadow-2xl md:p-8"
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[9px] font-black uppercase tracking-[.22em] text-cyan-300">
              Personalise your workspace
            </span>
            <h2 className="mt-2 text-2xl font-black text-white">
              Set up your business profile
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Tailor your workspace context so your agents draft relevant replies
              and workflows.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white"
            aria-label="Close business profile setup"
          >
            <X size={18} />
          </button>
        </div>

        <label className="mt-6 block text-xs font-bold text-slate-300">
          Business or workspace name
          <input
            value={form.businessName}
            onChange={(e) => update("businessName", e.target.value)}
            required
            maxLength={80}
            placeholder="e.g. Savannah Growth Studio"
            className="mt-2 w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
          />
        </label>

        <div className="mt-6">
          <p className="mb-3 text-xs font-bold text-slate-300">
            Primary business category
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {INDUSTRIES.map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => update("industry", id)}
                className={`flex items-center gap-2 rounded-xl border p-3 text-left text-[11px] font-semibold transition ${form.industry === id
                  ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-100"
                  : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20"
                  }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-300">
            Team size
            <select
              value={form.size}
              onChange={(e) => update("size", e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-sm text-white"
            >
              <option value="solo">Just me</option>
              <option value="2-5">2–5 people</option>
              <option value="6-20">6–20 people</option>
              <option value="21-50">21–50 people</option>
              <option value="51-200">51–200 people</option>
              <option value="200+">200+ people</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-300">
            Website (optional)
            <input
              value={form.website}
              onChange={(e) => update("website", e.target.value)}
              placeholder="https://example.com"
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-sm text-white outline-none focus:border-cyan-400"
            />
          </label>
        </div>

        <div className="mt-6">
          <p className="mb-3 text-xs font-bold text-slate-300">
            Top priorities right now
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {OBJECTIVES.map((goal) => (
              <button
                type="button"
                key={goal}
                onClick={() => toggleGoal(goal)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[11px] ${form.goals.includes(goal)
                  ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-100"
                  : "border-white/10 text-slate-400 hover:bg-white/[0.03]"
                  }`}
              >
                {form.goals.includes(goal) ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <Circle size={14} />
                )}
                {goal}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 px-5 py-3 text-xs font-bold text-slate-400 hover:bg-white/5"
          >
            Do this later
          </button>
          <button
            type="submit"
            className="rounded-xl bg-cyan-400 px-6 py-3 text-xs font-black text-slate-950 hover:bg-cyan-300"
          >
            Save business profile <ArrowRight size={14} className="ml-1 inline" />
          </button>
        </div>
      </form>
    </div>
  );
}

function Metric({ label, value, detail, icon: Icon, tone = "cyan" }) {
  const tones = {
    cyan: "text-cyan-300 bg-cyan-400/10",
    violet: "text-violet-300 bg-violet-400/10",
    emerald: "text-emerald-300 bg-emerald-400/10",
    amber: "text-amber-300 bg-amber-400/10",
  };
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 md:p-5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-500">
          {label}
        </span>
        <span className={`rounded-lg p-2 ${tones[tone]}`}>
          <Icon size={16} />
        </span>
      </div>
      <p className="mt-4 text-2xl font-black tracking-tight text-white">
        {value}
      </p>
      <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user, subscription, isGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(readProfile);
  const [setupOpen, setSetupOpen] = useState(false);
  const [goals, setGoals] = useState([]);
  const [executions, setExecutions] = useState([]);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const tier =
    typeof subscription === "string"
      ? subscription
      : subscription?.tier || subscription?.plan_id || "free";
  const isFree = String(tier).toLowerCase() === "free" || isGuest;
  const industryLabel =
    INDUSTRIES.find((i) => i.id === profile?.industry)?.label ||
    "General business";

  const refresh = useCallback(async () => {
    setLoading(true);
    const [h, g, e] = await Promise.all([
      apiFetch("/health").catch(() => null),
      apiFetch("/goals").catch(() => []),
      isFree ? Promise.resolve([]) : apiFetch("/executions").catch(() => []),
    ]);
    setHealth(h);
    setGoals(Array.isArray(g) ? g : []);
    setExecutions(Array.isArray(e) ? e : []);
    setLoading(false);
  }, [isFree]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (new URLSearchParams(location.search).get("setup") === "1") {
      setSetupOpen(true);
    }
  }, [location.search]);

  const saveProfile = (value) => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(value));
    window.dispatchEvent(new Event("nexus:business-profile-updated"));
    setProfile(value);
    setSetupOpen(false);
    navigate("/dashboard", { replace: true });
  };

  const activeGoals = goals.filter((g) =>
    ["active", "running", "enabled"].includes(String(g.status || "").toLowerCase())
  ).length;
  const runningExecutions = executions.filter(
    (e) => String(e.status || "").toLowerCase() === "running"
  ).length;
  const firstName =
    user?.name?.split(" ")[0] || user?.email?.split("@")[0] || "there";

  const onboardingSteps = [
    {
      label: "Set up business profile",
      done: Boolean(profile?.businessName),
      actionLabel: profile?.businessName ? "Edit" : "Set up",
      onClick: () => setSetupOpen(true),
    },
    {
      label: "Create your first workflow or goal",
      done: goals.length > 0,
      actionLabel: "Create",
      to: "/goals",
    },
    {
      label: "Review agents & approval rules",
      done: activeGoals > 0,
      actionLabel: "Open agents",
      to: "/agents",
    },
    {
      label: "Test webhooks or estimate lead leak",
      done: false,
      actionLabel: "Open /tools",
      to: "/tools",
    },
  ];

  const completedCount = onboardingSteps.filter((s) => s.done).length;

  return (
    <div className="mx-auto max-w-[1500px] space-y-7">
      {setupOpen && (
        <ProfileSetup
          initial={profile}
          onClose={() => setSetupOpen(false)}
          onSave={saveProfile}
        />
      )}

      {/* Non-blocking profile setup banner when profile is incomplete */}
      {!profile?.businessName && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] px-5 py-3.5 sm:flex-row sm:items-center">
          <p className="text-xs text-amber-100">
            <strong>Complete your business profile</strong> so LeadRescue,
            SupportOps, and Sales Assistant tailor drafts to your industry.
          </p>
          <button
            type="button"
            onClick={() => setSetupOpen(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-300 px-3.5 py-2 text-[10px] font-black uppercase tracking-wider text-slate-950 hover:bg-amber-200"
          >
            Set up profile <ArrowRight size={12} />
          </button>
        </div>
      )}

      {/* Workspace Header */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-400/15 bg-gradient-to-br from-[#102b43] via-[#0d2035] to-[#101b32] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-[-130px] right-[25%] h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-[9px] font-black uppercase tracking-[.2em] text-cyan-200">
              <ShieldCheck size={12} /> Safe Autonomy Workspace ·{" "}
              {String(tier).toUpperCase()}
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-white md:text-4xl">
              Good to see you, {firstName}.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              {profile?.businessName
                ? `${profile.businessName} (${industryLabel}) is set up for lead recovery, support triage, and approved workflows.`
                : "Manage lead recovery, sales follow-ups, support tickets, and social workflows with human approvals before anything goes out."}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-white/10 bg-black/15 px-3 py-2 text-[10px] font-semibold text-slate-300">
                {profile?.businessName || "Workspace profile pending"}
              </span>
              <span className="rounded-lg border border-white/10 bg-black/15 px-3 py-2 text-[10px] font-semibold text-slate-300">
                {industryLabel}
              </span>
              <button
                type="button"
                onClick={() => setSetupOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-[10px] font-bold text-cyan-300 hover:bg-white/5"
              >
                <Settings2 size={12} /> Edit profile
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/goals"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-[11px] font-black text-slate-950 shadow-lg shadow-cyan-950/30 hover:bg-cyan-300"
            >
              New workflow <ArrowUpRight size={15} />
            </Link>
            <Link
              to={isFree ? "/pricing" : "/agents"}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-[11px] font-bold text-white hover:bg-white/10"
            >
              {isFree ? "Upgrade plan" : "Manage agents"}{" "}
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Operational KPIs */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric
          label="Active workflows"
          value={loading ? "—" : activeGoals}
          detail="Enabled automation goals"
          icon={Workflow}
          tone="cyan"
        />
        <Metric
          label="Running executions"
          value={loading ? "—" : isFree ? "Upgrade to view" : runningExecutions}
          detail={isFree ? "Live execution log on paid tiers" : "Active background runs"}
          icon={Activity}
          tone="violet"
        />
        <Metric
          label="Total goals"
          value={loading ? "—" : goals.length}
          detail="Configured in workspace"
          icon={Target}
          tone="emerald"
        />
        <Metric
          label="Platform status"
          value={health?.status === "ok" ? "Operational" : "Check status"}
          detail="Nexus Core API & workers"
          icon={Zap}
          tone="amber"
        />
      </section>

      {/* 4 Core Agents Quick-Launch Grid */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[.22em] text-cyan-300">
              4 Specialized Agents
            </p>
            <h2 className="mt-1 text-xl font-black text-white md:text-2xl">
              Jump straight into your active tools.
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Clear boundaries across inbound recovery, outbound sales, support,
              and social media.
            </p>
          </div>
          <Link
            to="/agents"
            className="text-[10px] font-bold text-cyan-300 hover:text-cyan-200"
          >
            Browse all agents &amp; workflows →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {AGENT_WORKSPACE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.id}
                className={`flex flex-col justify-between rounded-2xl border ${card.border} bg-[#0b192a] p-5`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-xl p-2.5 ${card.bg} ${card.accent}`}>
                      <Icon size={18} />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[8px] font-black uppercase tracking-wider ${card.bg} ${card.accent}`}
                    >
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-black text-white">
                    {card.name}
                  </h3>
                  <p className="mt-0.5 text-[10px] font-semibold text-slate-400">
                    {card.scope}
                  </p>
                  <p className="mt-2.5 text-xs leading-5 text-slate-400">
                    {card.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-white/[0.07] pt-3.5">
                  <AgentAction
                    path={card.path}
                    external={card.external}
                    className="inline-flex items-center gap-1.5 text-[11px] font-black text-cyan-300 hover:text-cyan-200"
                  >
                    {card.cta} <ArrowUpRight size={14} />
                  </AgentAction>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Onboarding Checklist + Quick Utilities / Upgrade Card */}
      <section className="grid gap-4 xl:grid-cols-[1.2fr_.8fr]">
        <article className="rounded-2xl border border-white/[0.08] bg-[#0b192a] p-5 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[.2em] text-amber-300">
                Workspace Readiness
              </p>
              <h2 className="mt-1 text-lg font-black text-white">
                Getting started checklist ({completedCount}/{onboardingSteps.length})
              </h2>
            </div>
            <Link
              to="/goals"
              className="text-[10px] font-bold text-cyan-300 hover:text-cyan-200"
            >
              Manage goals →
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {onboardingSteps.map((step) => (
              <div
                key={step.label}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={
                      step.done ? "text-emerald-300" : "text-slate-600"
                    }
                  >
                    {step.done ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                  </span>
                  <span
                    className={`text-xs ${step.done ? "text-slate-500 line-through" : "text-slate-200"
                      }`}
                  >
                    {step.label}
                  </span>
                </div>

                {step.onClick ? (
                  <button
                    type="button"
                    onClick={step.onClick}
                    className="text-[10px] font-bold text-cyan-300 hover:text-cyan-200"
                  >
                    {step.actionLabel}
                  </button>
                ) : (
                  <Link
                    to={step.to}
                    className="text-[10px] font-bold text-cyan-300 hover:text-cyan-200"
                  >
                    {step.actionLabel}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0b192a] p-5 md:p-6">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[.2em] text-cyan-300">
              Operations &amp; Plan
            </p>
            <h2 className="mt-1 text-lg font-black text-white">
              {isFree ? "Free Workspace Active" : `Plan: ${String(tier)}`}
            </h2>
            <p className="mt-2 text-xs leading-5 text-slate-400">
              {isFree
                ? "Start free and upgrade directly to billing when you need higher workflow volume, live execution logs, or expanded seats."
                : "Your workspace has active workflow capacity. Review usage or adjust plan tiers anytime."}
            </p>

            <div className="mt-4 space-y-2.5 rounded-xl border border-white/[0.07] bg-[#07111f] p-4 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-slate-400">
                  <Calculator size={14} className="text-amber-300" /> Sales-Leak &amp; Webhooks
                </span>
                <Link
                  to="/tools"
                  className="font-bold text-cyan-300 hover:text-cyan-200"
                >
                  Open /tools →
                </Link>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-slate-400">
                  <Bot size={14} className="text-cyan-300" /> Agent Catalog
                </span>
                <Link
                  to="/agents"
                  className="font-bold text-cyan-300 hover:text-cyan-200"
                >
                  View all →
                </Link>
              </div>
            </div>
          </div>

          <Link
            to="/pricing"
            className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-3 text-[10px] font-black uppercase tracking-wider text-cyan-200 hover:bg-cyan-400/15"
          >
            {isFree ? "Compare upgrade plans" : "Manage subscription"}
            <ArrowUpRight size={14} />
          </Link>
        </article>
      </section>

      {/* Marketplace / Ecosystem Footer Strip */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.07] bg-gradient-to-r from-[#101d31] to-[#0b192a] p-5 md:flex-row md:items-center md:p-6">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
            <Store size={20} />
          </span>
          <div>
            <h3 className="text-sm font-black text-white">
              Need specialist workflows or compliance tools?
            </h3>
            <p className="mt-1 text-[10px] text-slate-500">
              Explore additional agents and specialist modules inside your
              Nexus Core workspace.
            </p>
          </div>
        </div>
        <Link
          to="/agents"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-white/10 px-4 py-3 text-[10px] font-bold text-slate-200 hover:border-cyan-400/30 hover:text-cyan-200 md:self-auto"
        >
          Explore solutions <ArrowUpRight size={14} />
        </Link>
      </section>

      <p className="pb-2 text-center text-[9px] text-slate-700">
        Nexus Core · Safe Autonomy · LeadRescue · Sales Assistant · SupportOps ·
        SocialOps
      </p>
    </div>
  );
}