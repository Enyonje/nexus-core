import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MessageCircle, Phone, Mail, Smartphone, Globe, Share2, Copy, X, CheckCircle2, ShieldCheck, ExternalLink } from "lucide-react";
import { SUPPORTOPS_API } from "../config/paths";
import { tokenStore } from "../../../auth/tokenStore";

const CATALOG = {
    whatsapp: { label: "WhatsApp Business", icon: MessageCircle, blurb: "Connect your Meta Business account", method: "meta", description: "Authorize Meta and choose an existing WhatsApp Business phone number. Nexus Core handles tokens and webhook setup." },
    voice: { label: "Phone calls", icon: Phone, blurb: "Connect a Nexus-managed phone number", method: "voice", description: "Enter the Twilio phone number assigned to your workspace. Nexus Core manages the provider connection." },
    sms: { label: "SMS", icon: Smartphone, blurb: "Nexus-managed Africa’s Talking", method: "sms", description: "SMS is provided through the Nexus Core messaging account. No API key is required." },
    email: { label: "Email", icon: Mail, blurb: "Connect Google Workspace or Microsoft 365", method: "email", description: "Authorize the mailbox that your team uses for customer replies." },
    web: { label: "Web chat", icon: Globe, blurb: "Add live chat to your website", method: "web", description: "Enter your website domain. Nexus Core generates the installation snippet." },
    social: { label: "Social inbox", icon: Share2, blurb: "Connect Facebook and Instagram", method: "meta", description: "Authorize Meta and select a Facebook Page connected to your Instagram professional account." },
};

async function call(method, url, body) {
    const token = tokenStore.get("nexus-core");
    const org = localStorage.getItem("activeOrgId") || localStorage.getItem("orgId");
    if (!token) throw new Error("Your Nexus Core session has expired. Sign in again.");
    const res = await fetch(url, {
        method, credentials: "include",
        headers: { Authorization: `Bearer ${token}`, "X-App-Slug": "supportops", Accept: "application/json", ...(org ? { "X-Org-Id": org } : {}), ...(body !== undefined ? { "Content-Type": "application/json" } : {}) },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const text = await res.text();
    let data; try { data = text ? JSON.parse(text) : null; } catch { data = null; }
    if (!res.ok) throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
    if (data === null) throw new Error("The server returned an unexpected response.");
    return data;
}

const copy = (value) => navigator.clipboard.writeText(value).then(() => toast.success("Copied to clipboard"));
function CopyRow({ label, value }) {
    return <div><p className="text-[11px] text-slate-400 mb-1">{label}</p><div className="flex items-center gap-2 rounded-lg bg-slate-950 border border-slate-800 px-3 py-2"><code className="flex-1 text-xs text-cyan-300 break-all">{value}</code><button type="button" onClick={() => copy(value)} aria-label={`Copy ${label}`} className="text-slate-400 hover:text-white"><Copy className="h-4 w-4" /></button></div></div>;
}

export default function ChannelsPage() {
    const [rows, setRows] = useState({});
    const [loading, setLoading] = useState(true);
    const [active, setActive] = useState(null);
    const [form, setForm] = useState({});
    const [emailProvider, setEmailProvider] = useState("google");
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);

    const load = useCallback(async () => {
        try {
            const list = await call("GET", SUPPORTOPS_API.tickets("/channels"));
            setRows(Object.fromEntries((Array.isArray(list) ? list : []).map((row) => [row.key, row])));
        } catch (err) { toast.error(err.message); } finally { setLoading(false); }
    }, []);
    useEffect(() => {
        const query = new URLSearchParams(window.location.search);
        if (query.get("connected") === "1") toast.success(`${query.get("channel") || "Channel"} connected successfully`);
        if (query.get("connected") === "0") toast.error(query.get("error") || "Channel authorization failed");
        if (query.has("connected")) { query.delete("connected"); query.delete("channel"); query.delete("account"); query.delete("error"); window.history.replaceState({}, "", `${window.location.pathname}${query.toString() ? `?${query}` : ""}`); }
        load();
    }, [load]);

    const spec = active ? CATALOG[active] : null;
    const connected = Boolean(active && rows[active]?.connected);
    const open = (key) => { setActive(key); setForm({}); setResult(rows[key] || null); };
    const close = () => { setActive(null); setResult(null); setForm({}); };

    const beginOAuth = async (provider) => {
        setBusy(true);
        try {
            const data = await call("GET", SUPPORTOPS_API.tickets(`/channels/oauth/${provider}/start?key=${encodeURIComponent(active)}`));
            if (!data?.url) throw new Error("The API did not return an authorization URL.");
            window.location.assign(data.url);
        } catch (err) { toast.error(err.message); setBusy(false); }
    };

    async function quickConnect(e) {
        e.preventDefault(); setBusy(true);
        try {
            const row = await call("POST", SUPPORTOPS_API.tickets(`/channels/${active}/connect`), form);
            setRows((previous) => ({ ...previous, [active]: row })); setResult(row);
            toast.success(active === "web" ? "Web chat connected" : "Provider connection configured");
        } catch (err) { toast.error(err.message); } finally { setBusy(false); }
    }

    async function disconnect() {
        if (!window.confirm(`Disconnect ${spec.label}? New messages will stop arriving.`)) return;
        setBusy(true);
        try { await call("DELETE", SUPPORTOPS_API.tickets(`/channels/${active}`)); setRows((previous) => { const next = { ...previous }; delete next[active]; return next; }); close(); toast.success("Channel disconnected"); }
        catch (err) { toast.error(err.message); } finally { setBusy(false); }
    }

    const widgetSnippet = useMemo(() => result?.webhookUrl ? `<script src="${result.webhookUrl.split("/api/")[0]}/api/v1/supportops/chat/widget.js" data-key="${result.webhookUrl.split("/").pop()}" data-api="${result.webhookUrl.split("/api/")[0]}" defer></script>` : "", [result]);

    return <div className="min-h-screen bg-[#030712] text-slate-100 px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Channels</h1>
        <p className="text-sm text-slate-400 mt-1 mb-8">Connect customer conversations without handling developer credentials. Nexus Core securely manages provider authorization and webhooks.</p>
        {loading ? <p className="text-slate-400 text-sm">Loading channels…</p> : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {Object.entries(CATALOG).map(([key, channel]) => { const row = rows[key]; const Icon = channel.icon; return <div key={key} className="rounded-2xl bg-slate-900/40 border border-slate-800/80 p-5 flex flex-col justify-between min-h-40">
                <div className="flex items-start gap-3 mb-5"><span className="p-2.5 rounded-xl bg-white/5 border border-white/10"><Icon className="h-5 w-5 text-cyan-400" /></span><div><p className="font-semibold">{channel.label}</p><p className="text-xs text-slate-500">{channel.blurb}</p></div></div>
                <div className="flex items-center justify-between gap-3"><span className={`text-xs ${row?.connected ? "text-emerald-400" : "text-slate-500"}`}>{row?.connected ? (row.lastEventAt ? `Last message ${new Date(row.lastEventAt).toLocaleString()}` : "Connected · waiting for messages") : row?.status === "pending" ? "Setup pending" : "Not connected"}</span><button type="button" onClick={() => open(key)} className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white">{row?.connected ? "Manage" : "Connect"}</button></div>
            </div>; })}
        </div>}
        {spec && <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={close}><aside className="w-full max-w-md h-full overflow-y-auto bg-[#0B1220] border-l border-white/10 p-6" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between mb-6"><h2 className="flex items-center gap-2 text-lg font-bold"><spec.icon className="h-5 w-5 text-cyan-400" />{spec.label}</h2><button type="button" onClick={close} aria-label="Close" className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button></div>
            <p className="text-sm text-slate-400 mb-6">{spec.description}</p>
            {active === "whatsapp" || active === "social" ? <button type="button" disabled={busy} onClick={() => beginOAuth("meta")} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-sm disabled:opacity-50"><ExternalLink className="h-4 w-4" />{busy ? "Opening Meta…" : "Continue with Facebook / Meta"}</button> : null}
            {active === "email" && <div className="space-y-3"><div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => setEmailProvider("google")} className={`rounded-lg py-2 text-sm border ${emailProvider === "google" ? "border-blue-500 bg-blue-500/10" : "border-slate-700"}`}>Google</button><button type="button" onClick={() => setEmailProvider("microsoft")} className={`rounded-lg py-2 text-sm border ${emailProvider === "microsoft" ? "border-blue-500 bg-blue-500/10" : "border-slate-700"}`}>Microsoft</button></div><button type="button" disabled={busy} onClick={() => beginOAuth(emailProvider)} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-sm disabled:opacity-50"><ExternalLink className="h-4 w-4" />{busy ? "Opening authorization…" : `Continue with ${emailProvider === "google" ? "Google" : "Microsoft"}`}</button></div>}
            {active === "voice" && <form onSubmit={quickConnect} className="space-y-3"><label className="block"><span className="text-xs text-slate-400">Twilio phone number</span><input value={form.phoneNumber || ""} onChange={(e) => setForm({ phoneNumber: e.target.value })} placeholder="+254700000000" required className="mt-1 w-full px-3 py-2 rounded-lg border border-white/10 bg-slate-950 text-sm text-white" /></label><p className="text-xs text-slate-500">Use a phone number provisioned in the Nexus Core voice account.</p><button disabled={busy} className="w-full py-2.5 rounded-lg bg-blue-600 text-sm font-semibold disabled:opacity-50">{busy ? "Connecting…" : "Connect phone number"}</button></form>}
            {active === "sms" && <div className="space-y-3"><div className="rounded-xl border border-white/10 bg-slate-950/70 p-4"><p className="text-sm font-medium">Managed by Nexus Core</p><p className="text-xs text-slate-400 mt-1">Your workspace will use the centrally configured Africa’s Talking account. API credentials are never exposed to workspace users.</p></div><button type="button" disabled={busy} onClick={() => quickConnect({ preventDefault() {} })} className="w-full py-2.5 rounded-lg bg-blue-600 text-sm font-semibold disabled:opacity-50">{busy ? "Connecting…" : "Enable SMS"}</button></div>}
            {active === "web" && <form onSubmit={quickConnect} className="space-y-3"><label className="block"><span className="text-xs text-slate-400">Website domain</span><input value={form.domain || ""} onChange={(e) => setForm({ domain: e.target.value })} placeholder="yourcompany.com" required className="mt-1 w-full px-3 py-2 rounded-lg border border-white/10 bg-slate-950 text-sm text-white" /></label><button disabled={busy} className="w-full py-2.5 rounded-lg bg-blue-600 text-sm font-semibold disabled:opacity-50">{busy ? "Connecting…" : "Connect website"}</button></form>}
            <div className="mt-7 space-y-4">
                {result?.webhookUrl && <><div className="flex items-center gap-2 text-sm font-semibold text-emerald-400"><CheckCircle2 className="h-4 w-4" />Webhook endpoint</div><CopyRow label="Webhook URL" value={result.webhookUrl} />{result.verifyToken && <CopyRow label="Verification token" value={result.verifyToken} />}</>}
                {active === "web" && result?.connected && <CopyRow label="Website widget snippet" value={widgetSnippet} />}
                {rows[active] && <button type="button" onClick={disconnect} disabled={busy} className="w-full py-2.5 rounded-lg border border-red-500/40 text-sm text-red-300 hover:bg-red-500/10 disabled:opacity-50">Disconnect channel</button>}
                <p className="flex items-center gap-2 text-[11px] text-slate-500"><ShieldCheck className="h-3.5 w-3.5" />Provider tokens are encrypted at rest and never displayed.</p>
            </div>
        </aside></div>}
    </div>;
}
