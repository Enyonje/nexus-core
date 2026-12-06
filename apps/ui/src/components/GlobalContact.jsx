import { useState } from "react";
import { Mail, MessageCircle, Linkedin, Facebook, X, ArrowUpRight } from "lucide-react";

const CONTACT = {
  whatsapp: "https://wa.me/254720377373",
  email: "mailto:admin@nexusthecore.com",
  linkedin: "https://www.linkedin.com/company/145477463",
  facebook: "https://www.facebook.com/profile.php?id=61596816902330",
};

export default function GlobalContact() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Contact Nexus Core"
          className="w-[min( calc(100vw-2rem), 21rem)] overflow-hidden rounded-2xl border border-white/10 bg-[#0b1728] text-white shadow-2xl shadow-black/50"
        >
          <div className="flex items-start justify-between border-b border-white/10 bg-gradient-to-r from-emerald-500/15 to-cyan-500/10 p-4">
            <div>
              <p className="text-sm font-bold">Talk to Nexus Core</p>
              <p className="mt-1 text-xs text-slate-400">Choose the easiest way to reach our team.</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close contact options" className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white">
              <X size={17} />
            </button>
          </div>
          <div className="space-y-2 p-3">
            <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-emerald-500 px-3 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
              <MessageCircle size={19} />
              <span className="flex-1">Chat on WhatsApp</span>
              <ArrowUpRight size={16} />
            </a>
            <a href={CONTACT.email} className="flex items-center gap-3 rounded-xl border border-white/10 px-3 py-3 text-sm text-slate-200 transition hover:bg-white/5">
              <Mail size={18} className="text-cyan-300" />
              <span className="flex-1">Email our team</span>
              <ArrowUpRight size={16} />
            </a>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <a href={CONTACT.linkedin} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-2 py-2.5 text-xs text-slate-300 hover:bg-white/5">
                <Linkedin size={15} /> LinkedIn
              </a>
              <a href={CONTACT.facebook} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-2 py-2.5 text-xs text-slate-300 hover:bg-white/5">
                <Facebook size={15} /> Facebook
              </a>
            </div>
            <p className="px-1 pb-1 text-center text-[11px] text-slate-500">WhatsApp: +254 720 377 373 · admin@nexusthecore.com</p>
          </div>
        </section>
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Close contact options" : "Contact Nexus Core on WhatsApp"}
        className="group flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-emerald-950/40 transition hover:-translate-y-0.5 hover:bg-emerald-400 focus:outline-none focus:ring-4 focus:ring-emerald-400/30"
      >
        {open ? <X size={20} /> : <MessageCircle size={21} />}
        <span>{open ? "Close" : "Chat with us"}</span>
      </button>
    </div>
  );
}
