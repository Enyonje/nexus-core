import { useNavigate, useParams } from "react-router-dom";
import TryTabs from "./TryTabs.jsx";
import { DEMO_AGENTS } from "./demoData.js";

export default function TryPage() {
  const { agent } = useParams();
  const navigate = useNavigate();
  const active = DEMO_AGENTS.some((a) => a.key === agent) ? agent : "leadrescue";
  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-14 text-white md:px-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-[10px] font-black uppercase tracking-[.24em] text-cyan-300">Try it live · no signup</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">See each agent work before you create anything.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">Pick an agent, open a sample message, and approve or edit the reply it drafted. Every agent works the same way: it prepares, you approve.</p>
        <div className="mt-8"><TryTabs activeKey={active} onChange={(k) => navigate(`/try/${k}`)} /></div>
      </div>
    </main>
  );
}
