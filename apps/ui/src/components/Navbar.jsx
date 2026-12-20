// src/components/Navbar.jsx — the one header used across the whole marketing site.
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const link = "rounded-md px-3 py-2 text-sm text-slate-300 hover:text-white";

export default function Navbar({ onToggleTheme, isDark }) {
  // isAuthenticated is the real signal; `user` is a guest object for signed-out visitors.
  const { isAuthenticated, loading } = useAuth();
  return (
    <nav aria-label="Main" className="relative z-30 border-b border-white/[0.07] bg-[#07111f] px-5 py-3 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
        <Link to="/" className="text-xl font-black text-cyan-300">Nexus Core</Link>
        <div className="flex flex-wrap items-center gap-1">
          <NavLink to="/agents" className={link}>Agents</NavLink>
          <NavLink to="/playbooks" className={link}>Playbooks</NavLink>
          <NavLink to="/pricing" className={link}>Pricing</NavLink>
          <details className="group relative">
            <summary className={`${link} cursor-pointer list-none`}>Resources ▾</summary>
            <div className="absolute right-0 mt-1 w-44 rounded-xl border border-white/10 bg-[#0b192a] p-2 text-sm shadow-xl">
              {[["Free tools", "/tools"], ["Blog", "/blog"], ["Docs", "/docs"], ["Enterprise", "/enterprise"], ["Contact", "/contact"]].map(([l, to]) => <Link key={to} to={to} className="block rounded-lg px-3 py-2 text-slate-300 hover:bg-white/5 hover:text-white">{l}</Link>)}
            </div>
          </details>
          <Link to="/try" className="ml-1 rounded-lg border border-cyan-300/40 px-3 py-2 text-sm font-bold text-cyan-200 hover:bg-cyan-300/10">Try it live</Link>
          {!loading && !isAuthenticated && (<><Link to="/login" className={link}>Sign in</Link><Link to="/register" className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-black text-slate-950 hover:bg-cyan-200">Start free</Link></>)}
          {!loading && isAuthenticated && <Link to="/dashboard" className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-black text-slate-950 hover:bg-cyan-200">Dashboard</Link>}
          <button type="button" onClick={onToggleTheme} aria-label="Toggle colour theme" className="rounded-md px-3 py-2 text-sm text-slate-400 hover:text-white">{isDark ? "Light" : "Dark"}</button>
        </div>
      </div>
    </nav>
  );
}
