import { defineAgent } from "../defineAgent.js";

export default defineAgent({
    slug: "leadrescue",
    name: "LeadRescue AI",
    category: "sales",
    status: "live",
    icon: "Zap",
    accent: "cyan",
    order: 1,
    summary: "Recovers WhatsApp and email enquiries that went quiet. Every reply is drafted for you to approve.",
    description: "LeadRescue AI reads incoming WhatsApp and email enquiries, drafts a reply in your tone, and waits for your approval before anything is sent. High-value and sensitive replies are always held for you.",
    capabilities: ["WhatsApp and email lead recovery", "Approval queue with one-tap send", "Missed-call and form follow-up", "Revenue recovered tracking"],
    launch: { to: "/try/leadrescue", label: "Try LeadRescue live" },
});
