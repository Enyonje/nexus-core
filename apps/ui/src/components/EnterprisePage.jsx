import { Link } from "react-router-dom";

export default function EnterprisePage() {
  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-14 text-white md:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="text-[10px] font-black uppercase tracking-[.24em] text-cyan-300">Enterprise and custom builds</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">Specialist agents for regulated, high-volume work.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">Most businesses start with the four growth agents. If your work involves customs, compliance or custom infrastructure, these builds are for you.</p>
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#0b192a] p-6">
          <h2 className="text-xl font-black">Cross-Border Compliance</h2>
          <p className="mt-2 text-sm text-slate-300">Customs audit, duty and tax calculation and M-Pesa duty payment for clearing and forwarding agents, with PDF assessment export and ICMS XML export.</p>
          <Link to="/compliance" className="mt-4 inline-block text-xs font-black uppercase tracking-wider text-cyan-300 hover:text-cyan-200">Open Cross-Border Compliance →</Link>
        </section>
        <section className="mt-5 rounded-2xl border border-white/10 bg-[#0b192a] p-6">
          <h2 className="text-xl font-black">Custom agent builds</h2>
          <p className="mt-2 text-sm text-slate-300">Dedicated infrastructure, custom integrations, role-based access and an SLA. Tell us the workflow and we will scope it.</p>
          <div className="mt-4 flex flex-wrap gap-5 text-xs font-black uppercase tracking-wider"><Link to="/contact" className="text-cyan-300 hover:text-cyan-200">Talk to us →</Link><Link to="/enterprise/agents" className="text-slate-300 hover:text-white">Full agent catalogue →</Link><Link to="/architecture" className="text-slate-300 hover:text-white">Architecture →</Link></div>
        </section>
        <p className="mt-8 text-sm text-slate-400">Running a shop, agency or clinic? <Link to="/agents" className="font-bold text-cyan-300 hover:text-cyan-200">See the four growth agents →</Link></p>
      </div>
    </main>
  );
}
