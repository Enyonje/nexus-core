import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";

const PLAYBOOKS = [
  { id: "ecommerce", title: "E-commerce stores", who: "Online shops selling through WhatsApp, Instagram and Shopify.", agent: "leadrescue",
    problem: "Stock, delivery and payment questions arrive all day. Slow answers become abandoned carts.", msgs: 40,
    templates: [["Stock question", "Good news, {size} is back in stock. Want me to reserve one for you? Same-day delivery in {area} before 4 pm."], ["Abandoned cart", "Hi {name}, you left {item} in your cart. I can hold it for you today. Need help with sizing or payment?"], ["Payment issue", "Sorry about that. Please send the M-Pesa confirmation code and I'll match it to your order right away."]] },
  { id: "agencies", title: "Service agencies", who: "Agencies and consultants that win work from enquiries and quotes.", agent: "sales-assistant",
    problem: "Quotes go quiet after three days and nobody notices until the client has chosen someone else.", msgs: 15,
    templates: [["Quote follow-up", "Hi {name}, just checking in on the quote I sent on {date}. Happy to adjust scope or timing. Would a 15-minute call help?"], ["New enquiry", "Thanks for reaching out about {service}. To suggest the right option, could you tell me your timeline and rough budget?"], ["Proposal viewed", "I saw you had a look at the proposal. Anything I can clarify before your team decides?"]] },
  { id: "clinics", title: "Local clinics and retail", who: "Clinics, salons and shops that take bookings by phone and WhatsApp.", agent: "support-ops",
    problem: "Missed calls and after-hours messages turn into patients and customers who book elsewhere.", msgs: 25,
    templates: [["Missed call", "Hi, sorry we missed your call. How can we help? You can also book here: {link}"], ["Reschedule", "No problem. We have {slot1} or {slot2} available. Which works better for you?"], ["Reminder", "Reminder: your appointment is tomorrow at {time}. Reply YES to confirm or tell us a better time."]] },
];

function Template({ label, text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard unavailable */ } };
  return (
    <div className="rounded-xl border border-white/10 bg-[#07111f] p-4">
      <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-400"><span>{label}</span><button type="button" onClick={copy} className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200">{copied ? <Check size={12} /> : <Copy size={12} />}{copied ? "Copied" : "Copy"}</button></div>
      <p className="mt-2 text-sm text-slate-200">{text}</p>
    </div>
  );
}

export default function PlaybooksPage() {
  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-14 text-white md:px-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-[10px] font-black uppercase tracking-[.24em] text-cyan-300">Industry playbooks</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Copy the messages that win the customer back.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">Three ready-made playbooks with the exact messages to start from. Use them by hand today, or let an agent draft them for you to approve.</p>
        <div className="mt-10 space-y-10">
          {PLAYBOOKS.map((p) => {
            const manual = (p.msgs * 3) / 60, approve = Math.max(1, Math.round((p.msgs * 10) / 60));
            return (
              <section key={p.id} id={p.id} className="rounded-2xl border border-white/10 bg-[#0b192a] p-6">
                <h2 className="text-2xl font-black">{p.title}</h2>
                <p className="mt-1 text-sm text-slate-400">{p.who}</p>
                <p className="mt-3 text-sm text-slate-200"><b className="text-rose-200">The leak: </b>{p.problem}</p>
                <div className="mt-5 grid gap-3 md:grid-cols-3">{p.templates.map(([l, t]) => <Template key={l} label={l} text={t} />)}</div>
                <p className="mt-5 text-xs text-slate-400">Illustrative arithmetic, not a measured result: {p.msgs} messages a day at about 3 minutes each is roughly {manual} hours of typing. Approving drafts at about 10 seconds each is roughly {approve} minutes.</p>
                <Link to={`/try/${p.agent}`} className="mt-4 inline-block text-xs font-black uppercase tracking-wider text-cyan-300 hover:text-cyan-200">See this playbook as a live demo →</Link>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
