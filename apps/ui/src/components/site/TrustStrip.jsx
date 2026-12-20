import { PILOT_PROOF, FOUNDER_URL } from "../../config/proof.js";

const WORKS_WITH = ["WhatsApp", "Email", "Shopify", "Stripe", "M-Pesa"];

export default function TrustStrip() {
  return (
    <section aria-label="Integrations and proof" className="border-y border-white/[0.07] px-5 py-6 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400"><span className="font-bold text-slate-300">Works with</span>{WORKS_WITH.map((n) => <span key={n} className="rounded-full border border-white/10 px-3 py-1 text-slate-200">{n}</span>)}</div>
        <p className="text-xs text-slate-400">Built around real WhatsApp, M-Pesa and Stripe webhooks by <a href={FOUNDER_URL} className="font-bold text-cyan-300 hover:text-cyan-200">Evans Nyonje</a>.</p>
      </div>
      {PILOT_PROOF.length > 0 && <ul className="mx-auto mt-5 grid max-w-7xl gap-3 sm:grid-cols-3">{PILOT_PROOF.map((p) => <li key={p.label} className="rounded-xl border border-white/10 bg-[#0b192a] p-4"><span className="text-2xl font-black text-white">{p.metric}</span><span className="block text-xs text-slate-300">{p.label}</span><span className="block text-[10px] text-slate-500">{p.source}</span></li>)}</ul>}
    </section>
  );
}
