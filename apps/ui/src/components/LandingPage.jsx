import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  TrendingUp,
  Target,
  Headset,
  Sparkles,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Eye,
  Lock,
  Building2,
  MessageSquareMore,
  Share2,
  Calculator,
  Check,
  X,
  Pencil,
  HelpCircle,
} from "lucide-react";

const PRODUCTS = [
  {
    id: "leadrescue",
    name: "LeadRescue AI",
    role: "Inbound WhatsApp & email lead recovery",
    badge: "INBOUND RECOVERY",
    description:
      "Surfaces unanswered WhatsApp and email enquiries and drafts timely follow-ups before warm leads go cold.",
    path: "/solutions/lead-follow-up-automation",
    icon: Target,
    accent: "text-amber-300",
    bg: "bg-amber-400/10",
    border: "border-amber-400/25",
    pill: "bg-amber-400/15 text-amber-200 border-amber-400/30",
    highlights: [
      "Catches missed WhatsApp & email enquiries fast",
      "Drafts context-aware nudges for human approval",
      "Recovers cold opportunities without spam",
    ],
    previewItems: [
      { label: "Missed WhatsApp Queue", status: "14 Overdue Leads Flagged" },
      { label: "Follow-Up Drafts", status: "Awaiting 1-Click Approval" },
      { label: "Recovery Window", status: "Under 24 Hours" },
    ],
  },
  {
    id: "sales-assistant",
    name: "Sales Assistant AI",
    role: "Outbound & pipeline qualification",
    badge: "OUTBOUND & PIPELINE",
    description:
      "Researches prospects, scores deal readiness, drafts outbound outreach, and moves qualified leads to booking.",
    path: "/agents",
    icon: Sparkles,
    accent: "text-cyan-300",
    bg: "bg-cyan-400/10",
    border: "border-cyan-400/25",
    pill: "bg-cyan-400/15 text-cyan-200 border-cyan-400/30",
    highlights: [
      "Prospect research & structured lead scoring",
      "Personalized outbound sequences & replies",
      "Pipeline qualification & meeting handoffs",
    ],
    previewItems: [
      { label: "Prospect Scoring", status: "High-Fit Leads Ranked" },
      { label: "Outbound Sequences", status: "Approval Gate Active" },
      { label: "Pipeline Stage", status: "Discovery Calls Queued" },
    ],
  },
  {
    id: "supportops",
    name: "SupportOps",
    role: "Ticket resolution & escalations",
    badge: "CUSTOMER SUPPORT",
    description:
      "Triages WhatsApp and email support tickets, drafts policy-aligned replies, and routes urgent escalations with SLA visibility.",
    path: "/solutions/customer-support-ticketing",
    icon: Headset,
    accent: "text-emerald-300",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/25",
    pill: "bg-emerald-400/15 text-emerald-200 border-emerald-400/30",
    highlights: [
      "Structured ticket triage & priority routing",
      "Drafted replies for fast human sign-off",
      "Real-time escalation & SLA tracking",
    ],
    previewItems: [
      { label: "Ticket Triage", status: "Routed by Priority & SLA" },
      { label: "Reply Drafts", status: "Ready for Agent Review" },
      { label: "Escalations", status: "Instant Alerting Enabled" },
    ],
  },
  {
    id: "socialops",
    name: "SocialOps",
    role: "Social publishing & engagement",
    badge: "SOCIAL & GROWTH",
    description:
      "Turns rough notes into scheduled social posts and drafts replies to comments and DMs across channels.",
    path: "/solutions/social-media-workflow",
    icon: TrendingUp,
    accent: "text-violet-300",
    bg: "bg-violet-400/10",
    border: "border-violet-400/25",
    pill: "bg-violet-400/15 text-violet-200 border-violet-400/30",
    highlights: [
      "Consistent multi-channel content calendar",
      "Drafted comment & DM responses",
      "Approval queue before any post goes live",
    ],
    previewItems: [
      { label: "Content Calendar", status: "Scheduled · Multi-Channel" },
      { label: "DM & Comment Queue", status: "Drafts Pending Review" },
      { label: "Publish Guardrail", status: "Human Sign-Off Required" },
    ],
  },
];

const GOVERNANCE_PILLARS = [
  {
    title: "Human Approvals Before Send",
    description:
      "Review and approve outbound WhatsApp messages, emails, social posts, and sensitive escalations before they reach customers.",
    icon: ShieldCheck,
    accent: "text-emerald-300",
    bg: "bg-emerald-400/10",
  },
  {
    title: "Scoped Access & Spend Limits",
    description:
      "Restrict tool permissions per agent, isolate workspaces, and cap daily execution spend so automation stays predictable.",
    icon: Lock,
    accent: "text-cyan-300",
    bg: "bg-cyan-400/10",
  },
  {
    title: "Full Execution Audit Trail",
    description:
      "Inspect every workflow run, approval decision, and ticket handoff across all four products from one place.",
    icon: Eye,
    accent: "text-violet-300",
    bg: "bg-violet-400/10",
  },
];

const NICHE_WORKFLOWS = [
  {
    id: "agencies",
    name: "Digital Agencies",
    summary:
      "Stop client campaign leads from going cold while keeping account managers in control of every reply.",
    icon: Share2,
    ctaLabel: "Explore lead follow-up automation",
    ctaPath: "/solutions/lead-follow-up-automation",
    steps: [
      {
        title: "1. Capture",
        detail:
          "LeadRescue flags unanswered WhatsApp and email enquiries from ad campaigns.",
      },
      {
        title: "2. Qualify",
        detail:
          "Sales Assistant drafts discovery follow-ups and scores budget and timeline fit.",
      },
      {
        title: "3. Approve",
        detail:
          "Account leads approve batched replies in minutes instead of chasing threads.",
      },
    ],
  },
  {
    id: "services",
    name: "Service Businesses",
    summary:
      "Respond faster to consultation and booking requests across clinics, advisory, real estate, and trades.",
    icon: Building2,
    ctaLabel: "Explore AI workflow automation",
    ctaPath: "/workflow-automation",
    steps: [
      {
        title: "1. Detect",
        detail:
          "Spot slow or missed booking enquiries across WhatsApp and inbox threads.",
      },
      {
        title: "2. Draft",
        detail:
          "Generate polite follow-ups with clear next steps and slot options.",
      },
      {
        title: "3. Confirm",
        detail:
          "Tap approve to send—zero unreviewed promises to prospective clients.",
      },
    ],
  },
  {
    id: "ecommerce",
    name: "E-Commerce & Retail",
    summary:
      "Turn chat questions, order issues, and M-Pesa/Stripe payment checks into repeat orders without bloating support headcount.",
    icon: MessageSquareMore,
    ctaLabel: "Explore customer support ticketing",
    ctaPath: "/solutions/customer-support-ticketing",
    steps: [
      {
        title: "1. Triage",
        detail:
          "SupportOps groups order status, delivery, and payment questions by urgency.",
      },
      {
        title: "2. Recover",
        detail:
          "LeadRescue drafts timely check-ins for buyers who paused before checkout.",
      },
      {
        title: "3. Resolve",
        detail:
          "Approve accurate answers fast and escalate edge cases with full context.",
      },
    ],
  },
];

const HOME_FAQS = [
  {
    question: "Does Nexus Core auto-send WhatsApp or email messages without approval?",
    answer:
      "No. Nexus Core prepares follow-ups and support replies in a human-in-the-loop approval queue so nothing goes out to a customer until you review and approve it.",
  },
  {
    question: "Does Nexus Core work with M-Pesa and Stripe webhooks?",
    answer:
      "Yes. You can test Daraja STK Push callbacks and Stripe payloads using our free M-Pesa & Stripe Webhook Tester and connect payment events directly to your lead recovery and support workflows.",
  },
  {
    question: "What is the difference between LeadRescue AI, Sales Assistant AI, SupportOps, and SocialOps?",
    answer:
      "LeadRescue AI recovers unanswered inbound WhatsApp and email enquiries; Sales Assistant AI handles outbound prospect research and qualification; SupportOps triages customer support tickets; and SocialOps schedules social posts and drafts DM/comment replies.",
  },
  {
    question: "Can I start for free without a credit card?",
    answer:
      "Yes. You can create a free Nexus Core workspace in under 3 minutes, test the Sales-Leak Calculator or Webhook Validator without signing up, and upgrade only when you scale.",
  },
];

export default function LandingPage() {
  const location = useLocation();
  const [selectedProductId, setSelectedProductId] = useState("leadrescue");
  const [activeNicheId, setActiveNicheId] = useState("agencies");

  // Embedded Sales-Leak Calculator state
  const [currency, setCurrency] = useState("KES");
  const [weeklyMissedLeads, setWeeklyMissedLeads] = useState(15);
  const [avgDealValue, setAvgDealValue] = useState(15000);
  const [closeRatePct, setCloseRatePct] = useState(20);

  // Interactive preview state for Approval Gate card
  const [approvalStatus, setApprovalStatus] = useState("pending");

  const activeProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0];
  const ActiveIcon = activeProduct.icon;

  const activeNiche =
    NICHE_WORKFLOWS.find((n) => n.id === activeNicheId) || NICHE_WORKFLOWS[0];

  const handleCurrencyToggle = (nextCurrency) => {
    if (nextCurrency === currency) return;
    setCurrency(nextCurrency);
    setAvgDealValue(nextCurrency === "USD" ? 120 : 15000);
  };

  const monthlyMissedLeads = Math.round(weeklyMissedLeads * 4.33);
  const lostDealsPerMonth = (monthlyMissedLeads * closeRatePct) / 100;
  const estimatedMonthlyLeak = Math.round(lostDealsPerMonth * avgDealValue);
  const estimatedRecovery30Pct = Math.round(estimatedMonthlyLeak * 0.3);

  const formatMoney = (amount) =>
    currency === "KES"
      ? `KES ${amount.toLocaleString("en-KE")}`
      : `$${amount.toLocaleString("en-US")}`;

  return (
    <div className="min-h-screen overflow-hidden bg-[#07111f] font-sans text-white selection:bg-cyan-400/30">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#94a3b808_1px,transparent_1px),linear-gradient(to_bottom,#94a3b808_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-cyan-500/10 blur-[140px]" />
        <div className="absolute -right-40 top-[35%] h-[520px] w-[520px] rounded-full bg-blue-600/10 blur-[150px]" />
      </div>

      {/* Header */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between border-b border-white/[0.07] px-5 py-5 md:px-8">
        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-xl font-black text-slate-950 shadow-lg shadow-cyan-950/40">
            N
          </span>
          <span className="text-lg font-black tracking-tight">
            Nexus<span className="text-cyan-300">Core</span>
            <small className="mt-0.5 block text-[8px] font-bold uppercase tracking-[.22em] text-slate-500">
              nexusthecore.com
            </small>
          </span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 text-[11px] font-bold text-slate-400 lg:flex"
        >
          <a href="#calculator" className="hover:text-white">
            Leak Calculator
          </a>
          <a href="#products" className="hover:text-white">
            4 Agents
          </a>
          <a href="#governance" className="hover:text-white">
            Safe Autonomy
          </a>
          <a href="#businesses" className="hover:text-white">
            Who it&apos;s for
          </a>
          <Link to="/tools" className="hover:text-white">
            Free Tools
          </Link>
          <Link to="/blog" className="hover:text-white">
            Blog
          </Link>
          <Link to="/pricing" className="hover:text-white">
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            state={{ from: location.pathname }}
            className="hidden rounded-xl px-4 py-2.5 text-[10px] font-bold text-slate-300 hover:bg-white/5 sm:block"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-xl bg-cyan-400 px-4 py-3 text-[10px] font-black text-slate-950 hover:bg-cyan-300"
          >
            Start free <ArrowUpRight size={13} className="ml-1 inline" />
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* HERO SECTION — Sole <h1> on the homepage */}
        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-14 md:px-8 md:pb-20 md:pt-20 lg:grid-cols-[1.05fr_.95fr]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-3.5 py-2 text-[9px] font-black uppercase tracking-[.2em] text-cyan-200">
              <Sparkles size={12} /> Safe Autonomy · WhatsApp &amp; Email Lead Recovery
            </span>

            <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-[-.04em] sm:text-5xl md:text-6xl">
              Recover lost WhatsApp &amp; email leads—
              <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-violet-300 bg-clip-text text-transparent">
                without sending a word until you approve.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300">
              Nexus Core runs four focused AI agents—
              <strong className="text-white">LeadRescue AI</strong>,{" "}
              <strong className="text-white">Sales Assistant AI</strong>,{" "}
              <strong className="text-white">SupportOps</strong>, and{" "}
              <strong className="text-white">SocialOps</strong>—with human
              approvals, spend caps, and clear boundaries across WhatsApp,
              email, and M-Pesa/Stripe workflows.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 px-7 py-4 text-[11px] font-black uppercase tracking-wider text-slate-950 shadow-xl shadow-cyan-950/30 hover:bg-cyan-300"
              >
                Start free workspace <ArrowRight size={15} />
              </Link>
              <a
                href="#calculator"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-7 py-4 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-white/[0.08]"
              >
                Calculate lost revenue
              </a>
            </div>

            <p className="mt-3.5 text-[11px] font-semibold text-cyan-200/90">
              Free workspace · No credit card required · Set up in 3 minutes
            </p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[11px] font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-cyan-300" /> Human-in-the-loop approvals
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-cyan-300" /> Daily spend guardrails
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-cyan-300" /> WhatsApp + Email ready
              </span>
            </div>
          </motion.div>

          {/* INTERACTIVE 4-AGENT PREVIEW */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="relative"
          >
            <div className="absolute inset-8 rounded-full bg-cyan-400/10 blur-[85px]" />
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b1a2c]/95 p-5 shadow-2xl shadow-black/50 backdrop-blur-xl md:p-7">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[.2em] text-cyan-300">
                    NexusCore Agent Suite
                  </p>
                  <p className="mt-1 text-lg font-black text-white">
                    Choose an agent to preview
                  </p>
                </div>
                <span className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-black text-emerald-300">
                  4 SPECIALIZED AGENTS
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {PRODUCTS.map((prod) => {
                  const isSelected = prod.id === selectedProductId;
                  return (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => setSelectedProductId(prod.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition ${isSelected
                        ? "border-cyan-400/50 bg-cyan-400/15 text-white"
                        : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:bg-white/[0.05] hover:text-white"
                        }`}
                    >
                      <p className="truncate text-xs font-black">{prod.name}</p>
                      <p className="mt-0.5 truncate text-[9px] text-slate-400">
                        {prod.badge}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#07111f] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-xl p-3 ${activeProduct.bg} ${activeProduct.accent}`}
                    >
                      <ActiveIcon size={20} />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {activeProduct.role}
                      </p>
                      <p className="text-lg font-black text-white">
                        {activeProduct.name}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={activeProduct.path}
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-400 px-3 py-2 text-[10px] font-black uppercase tracking-wider text-slate-950 hover:bg-cyan-300"
                  >
                    Explore solution <ArrowUpRight size={12} />
                  </Link>
                </div>

                <p className="mt-3.5 text-xs leading-6 text-slate-300">
                  {activeProduct.description}
                </p>

                <div className="mt-4 space-y-2 border-t border-white/[0.07] pt-4">
                  {activeProduct.previewItems.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-semibold text-slate-200">
                        {row.label}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${activeProduct.accent}`}
                      >
                        {row.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* EMBEDDED MINI SALES-LEAK CALCULATOR */}
        <section
          id="calculator"
          className="border-y border-white/[0.06] bg-[#0a1727]/90 px-5 py-16 md:px-8"
        >
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[.22em] text-amber-300">
                  <Calculator size={13} /> Sales-Leak Calculator
                </span>
                <div className="inline-flex rounded-lg border border-white/10 bg-[#07111f] p-1 text-[10px] font-black">
                  <button
                    type="button"
                    onClick={() => handleCurrencyToggle("KES")}
                    className={`rounded-md px-2.5 py-1 transition ${currency === "KES"
                      ? "bg-cyan-400 text-slate-950"
                      : "text-slate-400 hover:text-white"
                      }`}
                  >
                    KES
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCurrencyToggle("USD")}
                    className={`rounded-md px-2.5 py-1 transition ${currency === "USD"
                      ? "bg-cyan-400 text-slate-950"
                      : "text-slate-400 hover:text-white"
                      }`}
                  >
                    USD
                  </button>
                </div>
              </div>

              <h2 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
                How much revenue slipped through WhatsApp &amp; email last month?
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-slate-400">
                Adjust your numbers to estimate missed pipeline—then launch a
                free workspace to start recovering unanswered threads.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <label className="rounded-2xl border border-white/[0.08] bg-[#07111f] p-4">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Missed leads / week
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={weeklyMissedLeads}
                    onChange={(e) =>
                      setWeeklyMissedLeads(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-base font-black text-white focus:border-cyan-400 focus:outline-none"
                  />
                </label>

                <label className="rounded-2xl border border-white/[0.08] bg-[#07111f] p-4">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Avg. customer value ({currency})
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={10000000}
                    value={avgDealValue}
                    onChange={(e) =>
                      setAvgDealValue(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-base font-black text-white focus:border-cyan-400 focus:outline-none"
                  />
                </label>

                <label className="rounded-2xl border border-white/[0.08] bg-[#07111f] p-4">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Close rate (%)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={closeRatePct}
                    onChange={(e) =>
                      setCloseRatePct(
                        Math.min(100, Math.max(0, Number(e.target.value) || 0))
                      )
                    }
                    className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-base font-black text-white focus:border-cyan-400 focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <div className="rounded-3xl border border-amber-400/25 bg-[#0b1a2c] p-6 shadow-xl">
              <p className="text-[10px] font-black uppercase tracking-[.2em] text-amber-300">
                Estimated Monthly Revenue Leak
              </p>
              <p className="mt-2 text-4xl font-black tracking-tight text-white md:text-5xl">
                {formatMoney(estimatedMonthlyLeak)}
              </p>
              <p className="mt-2 text-xs text-slate-400">
                Based on ~{monthlyMissedLeads} unanswered enquiries/month and a{" "}
                {closeRatePct}% close rate.
              </p>

              <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
                <p className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                  Illustrative 30% Recovery Potential
                </p>
                <p className="mt-1 text-xl font-black text-white">
                  +{formatMoney(estimatedRecovery30Pct)} / month
                </p>
                <p className="mt-1 text-[11px] text-slate-300">
                  Actual results vary by response speed, offer fit, and human
                  follow-up approval.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 text-[11px] font-black uppercase tracking-wider text-slate-950 hover:bg-cyan-300"
                >
                  Start free workspace <ArrowRight size={14} />
                </Link>
                <Link
                  to="/tools/whatsapp-sales-leak-calculator"
                  className="text-xs font-bold text-cyan-300 hover:text-cyan-200"
                >
                  Open full WhatsApp sales-leak calculator →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4 CORE PRODUCTS SHOWCASE */}
        <section id="products" className="px-5 py-20 md:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[.24em] text-cyan-300">
                  4 Specialized Agents · Clear Boundaries
                </p>
                <h2 className="mt-2.5 text-3xl font-black tracking-tight md:text-4xl">
                  Every agent has a distinct job—zero overlap.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                  LeadRescue recovers missed inbound enquiries, Sales Assistant
                  drives outbound and pipeline qualification, SupportOps resolves
                  support tickets, and SocialOps handles social publishing and
                  engagement.
                </p>
              </div>
              <Link
                to="/agents"
                className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-cyan-300 hover:text-cyan-200"
              >
                Compare all agents <ArrowRight size={14} />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {PRODUCTS.map((product) => {
                const Icon = product.icon;
                return (
                  <article
                    key={product.id}
                    className={`flex flex-col justify-between rounded-2xl border ${product.border} bg-[#0b192a] p-6 transition hover:-translate-y-1 hover:bg-[#0f2138]`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-xl p-3 ${product.bg} ${product.accent}`}
                        >
                          <Icon size={20} />
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[8px] font-black tracking-wider ${product.pill}`}
                        >
                          {product.badge}
                        </span>
                      </div>

                      <p className="mt-5 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">
                        {product.role}
                      </p>
                      <h3 className="mt-1 text-xl font-black text-white">
                        {product.name}
                      </h3>
                      <p className="mt-3 text-xs leading-6 text-slate-300">
                        {product.description}
                      </p>

                      <ul className="mt-5 space-y-2 border-t border-white/[0.08] pt-4">
                        {product.highlights.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2 text-xs text-slate-400"
                          >
                            <CheckCircle2
                              size={14}
                              className={`mt-0.5 shrink-0 ${product.accent}`}
                            />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 border-t border-white/[0.08] pt-4">
                      <Link
                        to={product.path}
                        className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-cyan-300 hover:text-cyan-200"
                      >
                        Explore {product.name} <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* SAFE AUTONOMY & APPROVAL GATE PREVIEW */}
        <section
          id="governance"
          className="border-y border-white/[0.06] bg-white/[0.015] px-5 py-20 md:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="text-[9px] font-black uppercase tracking-[.24em] text-cyan-300">
                Safe Autonomy &amp; Governance
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
                Nothing goes out until you sign off.
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-400">
                Keep full command over customer communication, API permissions,
                and daily spend limits.
              </p>
            </div>

            {/* Interactive Approval Gate Card */}
            <div className="mx-auto mb-12 max-w-3xl rounded-3xl border border-cyan-400/25 bg-[#0b1a2c] p-6 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
                <span className="text-[10px] font-black uppercase tracking-[.2em] text-cyan-300">
                  Approval Gate Preview · LeadRescue AI
                </span>
                <span className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold text-slate-300">
                  Daily Spend Cap: $1.20 / $5.00 · Auto-Send: OFF
                </span>
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-300">
                <p>
                  <strong className="text-white">Trigger:</strong> David K. asked
                  about onboarding timeline on WhatsApp 19 hours ago (no reply).
                </p>
                <div className="rounded-xl border border-white/[0.08] bg-[#07111f] p-3.5 text-slate-200">
                  &ldquo;Hi David—following up on your WhatsApp note about getting
                  started. Would you like a quick 10-minute walkthrough today or
                  our setup checklist first?&rdquo;
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setApprovalStatus("approved")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 py-2 text-[10px] font-black uppercase tracking-wider text-slate-950 hover:bg-emerald-300"
                  >
                    <Check size={13} /> Approve &amp; Send
                  </button>
                  <button
                    type="button"
                    onClick={() => setApprovalStatus("edited")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-white/[0.08]"
                  >
                    <Pencil size={12} /> Edit Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setApprovalStatus("rejected")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-white"
                  >
                    <X size={12} /> Skip
                  </button>
                </div>

                <span className="text-[11px] font-bold text-cyan-300">
                  {approvalStatus === "pending" &&
                    "Status: Waiting for your approval"}
                  {approvalStatus === "approved" &&
                    "Status: Approved & queued to send"}
                  {approvalStatus === "edited" &&
                    "Status: Draft opened for quick edit"}
                  {approvalStatus === "rejected" &&
                    "Status: Skipped — nothing sent"}
                </span>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {GOVERNANCE_PILLARS.map(
                ({ title, description, icon: Icon, accent, bg }) => (
                  <article
                    key={title}
                    className="rounded-2xl border border-white/[0.08] bg-[#0b192a] p-6"
                  >
                    <span className={`inline-flex rounded-xl p-3 ${bg} ${accent}`}>
                      <Icon size={21} />
                    </span>
                    <h3 className="mt-5 text-xl font-black text-white">
                      {title}
                    </h3>
                    <p className="mt-3 text-xs leading-6 text-slate-400">
                      {description}
                    </p>
                  </article>
                )
              )}
            </div>
          </div>
        </section>

        {/* NARROWED WHO IT'S FOR (3 HIGH-FIT NICHES + 3-STEP WORKFLOWS) */}
        <section
          id="businesses"
          className="border-b border-white/[0.06] bg-[#0a1727] px-5 py-20 md:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[.24em] text-cyan-300">
                  Built for High-Velocity Teams
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
                  Three workflows built for how deals actually close.
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {NICHE_WORKFLOWS.map((niche) => {
                  const isActive = niche.id === activeNicheId;
                  return (
                    <button
                      key={niche.id}
                      type="button"
                      onClick={() => setActiveNicheId(niche.id)}
                      className={`rounded-xl border px-4 py-2.5 text-xs font-black transition ${isActive
                        ? "border-cyan-400 bg-cyan-400 text-slate-950"
                        : "border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]"
                        }`}
                    >
                      {niche.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 rounded-3xl border border-white/[0.08] bg-[#07111f] p-6 md:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-center">
                <div>
                  <h3 className="text-2xl font-black text-white">
                    {activeNiche.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-400">
                    {activeNiche.summary}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to={activeNiche.ctaPath}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-white/[0.08]"
                  >
                    {activeNiche.ctaLabel} <ArrowUpRight size={14} />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-[11px] font-black uppercase tracking-wider text-slate-950 hover:bg-cyan-300"
                  >
                    Try this workflow free <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {activeNiche.steps.map((step) => (
                  <div
                    key={step.title}
                    className="rounded-2xl border border-white/[0.07] bg-[#0b192a] p-5"
                  >
                    <h4 className="text-sm font-black text-cyan-300">
                      {step.title}
                    </h4>
                    <p className="mt-2 text-xs leading-6 text-slate-300">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION (Matches FAQPage JSON-LD in SeoManager for Rich SERP Snippets) */}
        <section id="faq" className="mx-auto max-w-5xl px-5 pt-20 md:px-8">
          <div className="mb-10 text-center">
            <span className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[.24em] text-cyan-300">
              <HelpCircle size={13} /> Frequently Asked Questions
            </span>
            <h2 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
              Safe AI lead recovery, explained.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {HOME_FAQS.map((item) => (
              <article
                key={item.question}
                className="rounded-2xl border border-white/[0.08] bg-[#0b192a] p-6"
              >
                <h3 className="text-base font-black text-white">
                  {item.question}
                </h3>
                <p className="mt-2.5 text-xs leading-6 text-slate-400">
                  {item.answer}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* PROOF BAR + FREE TOOLS + BOTTOM CTA */}
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
          <div className="mb-12 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b192a] p-5">
              <p className="text-2xl font-black text-cyan-300">
                100% Approval Gate
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Every outbound draft can require your sign-off before sending.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b192a] p-5">
              <p className="text-2xl font-black text-emerald-300">
                3-Minute Setup
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Start with a free workspace—no credit card required upfront.
              </p>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-[#0b192a] p-5">
              <p className="text-2xl font-black text-violet-300">
                Free Ops Utilities
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Run our{" "}
                <Link
                  to="/tools/mpesa-webhook-tester"
                  className="font-bold text-cyan-300 underline"
                >
                  M-Pesa &amp; Stripe Webhook Tester
                </Link>{" "}
                or{" "}
                <Link
                  to="/tools/whatsapp-sales-leak-calculator"
                  className="font-bold text-cyan-300 underline"
                >
                  WhatsApp Sales-Leak Calculator
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[28px] border border-cyan-300/20 bg-gradient-to-br from-[#12314a] via-[#10243b] to-[#161d38] px-6 py-14 text-center md:px-12">
            <div className="absolute -right-20 -top-32 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[.2em] text-cyan-200">
                <Zap size={13} /> LeadRescue · Sales Assistant · SupportOps ·
                SocialOps
              </span>
              <h2 className="mt-4 text-3xl font-black tracking-tight md:text-5xl">
                Stop losing leads in slow follow-ups.
              </h2>
              <p className="mt-5 text-sm leading-7 text-slate-300">
                Start a free workspace in 3 minutes with full human approval
                control and transparent upgrade paths when you scale.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  to="/register"
                  className="rounded-xl bg-cyan-400 px-7 py-4 text-[11px] font-black uppercase tracking-wider text-slate-950 hover:bg-cyan-300"
                >
                  Start free workspace{" "}
                  <ArrowRight size={14} className="ml-1 inline" />
                </Link>
                <Link
                  to="/pricing"
                  className="rounded-xl border border-white/15 px-7 py-4 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-white/5"
                >
                  Explore pricing
                </Link>
              </div>
              <p className="mt-3 text-[11px] text-cyan-200/80">
                Free workspace · No credit card required · Upgrade directly to
                billing when ready
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.07] px-5 py-8 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-[11px] text-slate-500 sm:flex-row">
          <span>
            © {new Date().getFullYear()} Nexus Core (nexusthecore.com). Safe AI
            Agents &amp; Business Workflow Automation.
          </span>
          <div className="flex flex-wrap gap-5">
            <Link to="/agents" className="hover:text-slate-300">
              Agents
            </Link>
            <Link to="/supportops" className="hover:text-slate-300">
              SupportOps
            </Link>
            <Link to="/tools/mpesa-webhook-tester" className="hover:text-slate-300">
              M-Pesa Webhook Tester
            </Link>
            <Link to="/tools/whatsapp-sales-leak-calculator" className="hover:text-slate-300">
              Sales-Leak Calculator
            </Link>
            <Link to="/blog" className="hover:text-slate-300">
              Blog
            </Link>
            <Link to="/pricing" className="hover:text-slate-300">
              Pricing
            </Link>
            <Link to="/contact" className="hover:text-slate-300">
              Contact
            </Link>
            <Link to="/privacy-policy" className="hover:text-slate-300">
              Privacy
            </Link>
            <Link to="/terms-of-service" className="hover:text-slate-300">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}