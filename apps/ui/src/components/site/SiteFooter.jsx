import { Link } from "react-router-dom";

const COLS = [
  ["Agents", [["LeadRescue", "/try/leadrescue"], ["Sales Assistant", "/try/sales-assistant"], ["SupportOps", "/try/support-ops"], ["SocialOps", "/try/socialops"]]],
  ["Learn", [["Playbooks", "/playbooks"], ["Free tools", "/tools"], ["Blog", "/blog"], ["Docs", "/docs"]]],
  ["Company", [["Pricing", "/pricing"], ["Enterprise", "/enterprise"], ["Careers", "/careers"], ["Contact", "/contact"]]],
  ["Legal", [["Privacy", "/privacy-policy"], ["Terms", "/terms-of-service"]]],
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#07111f] px-5 py-10 text-slate-400 md:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-1"><p className="text-lg font-black text-white">Nexus Core</p><p className="mt-2 text-xs">Agents that prepare the work. You approve it.</p></div>
        {COLS.map(([title, links]) => <nav key={title} aria-label={title}><p className="text-[10px] font-black uppercase tracking-wider text-slate-300">{title}</p><ul className="mt-3 space-y-2 text-xs">{links.map(([l, to]) => <li key={to}><Link to={to} className="hover:text-white">{l}</Link></li>)}</ul></nav>)}
      </div>
      <p className="mx-auto mt-8 max-w-7xl text-[11px] text-slate-500">© {new Date().getFullYear()} Nexus Core (nexusthecore.com).</p>
    </footer>
  );
}
