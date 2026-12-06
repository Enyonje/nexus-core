import React from "react";
import { Mail, MessageCircle, Linkedin, Facebook, ArrowUpRight } from "lucide-react";

const CONTACTS = [
  {
    label: "WhatsApp",
    detail: "+254 720 377 373",
    href: "https://wa.me/254720377373",
    icon: MessageCircle,
    primary: true,
  },
  {
    label: "Company email",
    detail: "admin@nexusthecore.com",
    href: "mailto:admin@nexusthecore.com",
    icon: Mail,
  },
  {
    label: "LinkedIn",
    detail: "Connect with Nexus Core",
    href: "https://www.linkedin.com/company/145477463",
    icon: Linkedin,
  },
  {
    label: "Facebook",
    detail: "Follow Nexus Core",
    href: "https://www.facebook.com/profile.php?id=61596816902330",
    icon: Facebook,
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#020617] px-5 py-16 text-white sm:px-8 lg:px-16">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-[.25em] text-cyan-400">Get in touch</p>
          <h1 className="text-5xl font-black tracking-tight sm:text-6xl">Let’s talk.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
            Have a question, need a demo, or want to explore how Nexus Core can help your business?
            Reach our team directly through any of the channels below.
          </p>
          <p className="mt-6 text-sm text-slate-500">Nairobi, Kenya · We look forward to hearing from you.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {CONTACTS.map(({ label, detail, href, icon: Icon, primary }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noreferrer" : undefined}
              className={`group flex min-h-36 flex-col justify-between rounded-2xl border p-5 transition hover:-translate-y-1 ${
                primary
                  ? "border-emerald-400/40 bg-emerald-500/10 hover:bg-emerald-500/15"
                  : "border-white/10 bg-white/[0.03] hover:border-cyan-400/40 hover:bg-white/[0.06]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${primary ? "bg-emerald-500 text-white" : "bg-cyan-400/10 text-cyan-300"}`}>
                  <Icon size={20} />
                </span>
                <ArrowUpRight size={18} className="text-slate-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white" />
              </div>
              <div>
                <h2 className="font-bold text-white">{label}</h2>
                <p className="mt-1 break-words text-sm text-slate-400">{detail}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
