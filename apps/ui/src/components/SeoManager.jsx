import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ORIGIN = "https://nexusthecore.com";
const metadata = {
  "/": { title: "Nexus Core — AI Lead Follow-Up, Support & Marketing Tools", description: "Recover cold leads, automate customer support tickets, and streamline social workflows with practical AI tools built for growing teams." },
  "/ai-agents": { title: "AI Agents for Business Workflows | Nexus Core", description: "Explore Nexus Core AI agents for business workflows, with tool access, approval gates, spending limits and auditable execution." },
  "/workflow-automation": { title: "AI Workflow Automation Software | Nexus Core", description: "Coordinate business workflows with AI agents, approved tool access, human review gates and execution visibility from Nexus Core." },
  "/agents": { title: "Nexus Core AI Products & Agents | Available Tools", description: "Explore live Nexus Core products for lead recovery, customer support and social media workflow automation." },
  "/pricing": { title: "Pricing — Nexus Core AI Workflow & Lead Recovery Plans", description: "Start free and scale with transparent monthly plans for LeadRescue, SupportOps, and SocialOps. No bloated enterprise contracts." },
  "/privacy-policy": { title: "Privacy Policy | Nexus Core Data Protection", description: "Read how Nexus Core handles account information, workspace data, product usage and privacy requests." },
  "/tools": { title: "Free Webhook Validator, Sales-Leak Calculator & Audit Tools", description: "Free browser-based utilities for teams and developers: validate Stripe/M-Pesa webhooks, calculate lost lead revenue, and check audit logs." },
  "/tools/webhook-validator": { title: "Free Webhook Payload & Signature Validator | Nexus Core", description: "Inspect webhook requests, payloads and signatures to troubleshoot integrations." },
  "/tools/webhook-signature-validator": { title: "Free Webhook Signature Validator | Nexus Core", description: "Validate webhook payload signatures and inspect request data for integration troubleshooting." },
  "/tools/sales-leak-calculator": { title: "Free Sales Leak Calculator | Nexus Core", description: "Estimate potential revenue lost through unanswered enquiries, slow follow-up and missed sales opportunities." },
  "/solutions/lead-follow-up-automation": { title: "Lead Follow-Up Automation for Small Businesses | LeadRescue", description: "Recover unanswered enquiries with organised email and WhatsApp follow-ups. Track lead status, prepare timely messages and keep opportunities moving." },
  "/solutions/customer-support-ticketing": { title: "Customer Support Ticket Management Software | SupportOps", description: "Organise customer enquiries, assign ticket ownership and coordinate support workflows with SupportOps by Nexus Core." },
  "/solutions/social-media-workflow": { title: "Social Media Workflow Management for Businesses | SocialOps", description: "Plan social content, coordinate campaigns and manage a consistent publishing workflow with SocialOps." },
  "/blog": { title: "AI Workflow, Lead Follow-Up & Support Guides | Nexus Core", description: "Actionable playbooks, follow-up templates, and workflow guides to help small businesses and agencies close more leads and resolve tickets faster." },
  "/compliance": { title: "Cross-Border Compliance Workspace | Nexus Core", description: "Nexus Core cross-border compliance workspace." },
  "/supportops": { title: "AI Customer Support Automation | SupportOps by Nexus Core", description: "Explore SupportOps AI for customer support workflows, ticket triage, team coordination and operational visibility." },
  "/supportops/features": { title: "SupportOps Features | AI Customer Support Workflows", description: "Discover SupportOps capabilities for ticket triage, support-team workflows, operational visibility and escalation management." },
  "/supportops/pricing": { title: "SupportOps Pricing | AI Customer Support Software", description: "Compare SupportOps plans for AI-assisted customer support workflows. Confirm current plan prices and availability before checkout." },
  "/supportops/demo": { title: "Explore the SupportOps Demo | Nexus Core", description: "Explore an interactive SupportOps preview with fictional sample tickets, inbox views and support workflow examples." },
  "/supportops/whatsapp-automation": { title: "WhatsApp Customer Support Automation | SupportOps AI", description: "Explore SupportOps for customer-support workflows across connected channels, including WhatsApp where configured." },
  "/contact": { title: "Contact Nexus Core | Product & Sales Enquiries", description: "Contact the Nexus Core team about AI agents, workflow automation and SupportOps customer support workflows." },
};
const noIndex = [/^\/(dashboard|goals|executions|admin|subscription|billing|insights|integrations|login|register|forgot-password|reset-password)(\/|$)/, /^\/supportops\/demo(\/|$)/, /^\/compliance(\/|$)/, /^\/supportops\/(login|register|auth|cancel|success|admin|agent|investor|management)(\/|$)/];

function upsertMeta(attribute, key, content) {
  let node = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!node) { node = document.createElement("meta"); node.setAttribute(attribute, key); document.head.appendChild(node); }
  node.setAttribute("content", content);
}

export default function SeoManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = metadata[pathname];
    if (noIndex.some((rule) => rule.test(pathname))) {
      upsertMeta("name", "robots", "noindex, follow");
      return;
    }
    if (!page) {
      upsertMeta("name", "robots", "index, follow, max-image-preview:large");
      return;
    }
    const canonical = `${ORIGIN}${pathname === "/" ? "/" : pathname}`;
    document.title = page.title;
    upsertMeta("name", "description", page.description);
    upsertMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1");
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:site_name", "Nexus Core");
    upsertMeta("property", "og:title", page.title);
    upsertMeta("property", "og:description", page.description);
    upsertMeta("property", "og:url", canonical);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", page.title);
    upsertMeta("name", "twitter:description", page.description);
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = canonical;
  }, [pathname]);
  return null;
}
