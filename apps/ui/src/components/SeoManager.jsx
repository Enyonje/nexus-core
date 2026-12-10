import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ORIGIN = "https://nexusthecore.com";

export const SEO_METADATA = {
  "/": {
    title: "WhatsApp & Email AI Lead Recovery with Human Approval | Nexus Core",
    description:
      "Recover lost WhatsApp & email leads and clear support tickets without sending a word until you approve. Built by Nexus Core (nexusthecore.com) with M-Pesa & Stripe webhook tools.",
  },
  "/ai-agents": {
    title: "AI Agents for Business Workflows | Nexus Core",
    description:
      "Explore Nexus Core AI agents for business workflows, with controlled tool access, human approval gates, spending limits and auditable execution.",
  },
  "/workflow-automation": {
    title: "AI Workflow Automation Software | Nexus Core",
    description:
      "Coordinate business workflows with AI agents, approved tool access, human review gates and execution visibility from Nexus Core.",
  },
  "/agents": {
    title: "AI Agents Directory: LeadRescue, Sales Assistant, SupportOps & SocialOps | Nexus Core",
    description:
      "Explore live Nexus Core products for WhatsApp & email lead recovery, customer support triage, and social media workflow automation.",
  },
  "/pricing": {
    title: "Pricing — Nexus Core AI Workflow & Lead Recovery Plans",
    description:
      "Start free and scale with transparent monthly or annual plans for LeadRescue, SupportOps, and SocialOps. Upgrade directly without enterprise lock-in.",
  },
  "/privacy-policy": {
    title: "Privacy Policy | Nexus Core Data Protection",
    description:
      "Read how Nexus Core handles account information, workspace data, product usage and privacy requests.",
  },
  "/terms-of-service": {
    title: "Terms of Service | Nexus Core",
    description:
      "Review the terms of service governing the use of Nexus Core, SupportOps, SocialOps, and developer tools.",
  },
  "/tools": {
    title: "Free M-Pesa Webhook Tester, Sales-Leak Calculator & Audit Tools | Nexus Core",
    description:
      "Free browser-based utilities for teams and developers: validate M-Pesa Daraja & Stripe webhooks, calculate lost lead revenue, and inspect audit logs.",
  },
  "/tools/webhook-validator": {
    title: "Free M-Pesa & Stripe Webhook Payload Validator | Nexus Core",
    description:
      "Inspect M-Pesa Daraja callbacks, Stripe webhook payloads, and HMAC signatures in seconds to troubleshoot integrations.",
  },
  "/tools/webhook-signature-validator": {
    title: "Free Webhook Signature Validator | Nexus Core",
    description:
      "Validate webhook payload signatures and inspect request data for M-Pesa and Stripe integration troubleshooting.",
  },
  "/tools/mpesa-webhook-tester": {
    title: "Free M-Pesa Daraja Callback & Webhook Tester | Nexus Core",
    description:
      "Test and validate M-Pesa Daraja STK Push callbacks and JSON webhook payloads instantly with Nexus Core's free developer tool.",
  },
  "/tools/sales-leak-calculator": {
    title: "WhatsApp & Email Sales-Leak Calculator | Nexus Core",
    description:
      "Estimate monthly revenue lost through unanswered enquiries, slow WhatsApp follow-ups, and missed sales opportunities.",
  },
  "/tools/whatsapp-sales-leak-calculator": {
    title: "WhatsApp Lead Response Time & Sales-Leak Calculator | Nexus Core",
    description:
      "Calculate how much revenue slow WhatsApp and email replies cost your business each month and estimate recovery ROI.",
  },
  "/tools/auditloganalyzer": {
    title: "Free JSON & Execution Audit Log Analyzer | Nexus Core",
    description:
      "Inspect, filter, and troubleshoot structured JSON audit logs and workflow execution traces directly in your browser.",
  },
  "/solutions/lead-follow-up-automation": {
    title: "WhatsApp & Email Lead Follow-Up Automation | LeadRescue by Nexus Core",
    description:
      "Recover unanswered enquiries with organised email and WhatsApp follow-ups. Track lead status, prepare human-approved messages, and keep deals moving.",
  },
  "/solutions/customer-support-ticketing": {
    title: "Customer Support Ticket Management Software | SupportOps by Nexus Core",
    description:
      "Organise customer enquiries, assign ticket ownership, and coordinate support workflows with escalation visibility in SupportOps.",
  },
  "/solutions/social-media-workflow": {
    title: "Social Media Workflow Management for Businesses | SocialOps by Nexus Core",
    description:
      "Plan social content, coordinate campaigns, and manage a consistent publishing workflow with human approvals using SocialOps.",
  },
  "/blog": {
    title: "WhatsApp Lead Recovery, AI Support & Webhook Guides | Nexus Core Blog",
    description:
      "Actionable playbooks, follow-up templates, and M-Pesa/Stripe webhook guides to help small businesses and agencies close more leads and resolve tickets faster.",
  },
  "/supportops": {
    title: "AI Customer Support Automation | SupportOps by Nexus Core",
    description:
      "Explore SupportOps AI for customer support workflows, ticket triage, team coordination, and SLA escalation visibility.",
  },
  "/supportops/features": {
    title: "SupportOps Features | AI Customer Support Workflows",
    description:
      "Discover SupportOps capabilities for ticket triage, support-team workflows, operational visibility, and escalation management.",
  },
  "/supportops/pricing": {
    title: "SupportOps Pricing | AI Customer Support Software",
    description:
      "Compare SupportOps plans for AI-assisted customer support workflows. Start free or upgrade directly to billing.",
  },
  "/supportops/whatsapp-automation": {
    title: "WhatsApp Customer Support Automation | SupportOps AI",
    description:
      "Coordinate WhatsApp and email customer-support workflows with human-approved replies and clear escalation tracking in SupportOps.",
  },
  "/contact": {
    title: "Contact Nexus Core | Product & Pilot Enquiries",
    description:
      "Contact the Nexus Core (nexusthecore.com) team about AI agents, workflow automation, and SupportOps customer support workflows.",
  },
  "/architecture": {
    title: "System Architecture & Governance | Nexus Core",
    description:
      "Learn how Nexus Core enforces controlled tool access, human-in-the-loop approvals, and auditable workflow execution.",
  },
  "/docs": {
    title: "Documentation & Workflow Guides | Nexus Core",
    description:
      "Technical and operational documentation for deploying Nexus Core AI agents, approval queues, and webhook integrations.",
  },
};

const NO_INDEX_RULES = [
  /^\/(dashboard|goals|executions|admin|subscription|billing|insights|integrations|login|register|forgot-password|reset-password)(\/|$)/,
  /^\/supportops\/demo(\/|$)/,
  /^\/compliance(\/|$)/,
  /^\/supportops\/(login|register|auth|cancel|success|admin|agent|investor|management)(\/|$)/,
];

function upsertMeta(attribute, key, content) {
  let node = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!node) {
    node = document.createElement("meta");
    node.setAttribute(attribute, key);
    document.head.appendChild(node);
  }
  node.setAttribute("content", content);
}

function upsertJsonLd(id, data) {
  let script = document.getElementById(id);
  if (!data) {
    if (script) script.remove();
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

function humanizeSlug(slug) {
  return decodeURIComponent(slug)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function resolveDynamicMeta(pathname) {
  if (SEO_METADATA[pathname]) return SEO_METADATA[pathname];

  if (pathname.startsWith("/agents/")) {
    const slug = pathname.replace("/agents/", "").split("/")[0];
    const name = humanizeSlug(slug);
    return {
      title: `${name} — AI Agent & Workflow Automation | Nexus Core`,
      description: `Deploy ${name} on Nexus Core (nexusthecore.com) with controlled tool access, human approval gates, and real-time execution visibility.`,
    };
  }

  if (pathname.startsWith("/blog/")) {
    const slug = pathname.replace("/blog/", "").split("/")[0];
    const topic = humanizeSlug(slug);
    return {
      title: `${topic} | Nexus Core Playbook`,
      description: `Practical guide on ${topic.toLowerCase()} — built for growing businesses using Nexus Core (nexusthecore.com).`,
    };
  }

  return null;
}

export default function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
    const canonical = `${ORIGIN}${cleanPath}`;

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = canonical;

    if (NO_INDEX_RULES.some((rule) => rule.test(cleanPath))) {
      upsertMeta("name", "robots", "noindex, follow");
      upsertJsonLd("nexus-faq-jsonld", null);
      return;
    }

    const page = resolveDynamicMeta(cleanPath);
    upsertMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1");

    if (page) {
      document.title = page.title;
      upsertMeta("name", "description", page.description);
      upsertMeta("property", "og:type", cleanPath.startsWith("/blog/") ? "article" : "website");
      upsertMeta("property", "og:site_name", "Nexus Core (nexusthecore)");
      upsertMeta("property", "og:title", page.title);
      upsertMeta("property", "og:description", page.description);
      upsertMeta("property", "og:url", canonical);
      upsertMeta("name", "twitter:card", "summary_large_image");
      upsertMeta("name", "twitter:title", page.title);
      upsertMeta("name", "twitter:description", page.description);
    }

    // Inject Homepage FAQPage + Organization Entity Disambiguation Schema
    if (cleanPath === "/") {
      upsertJsonLd("nexus-faq-jsonld", {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${ORIGIN}/#organization`,
            name: "Nexus Core",
            alternateName: ["nexusthecore", "NexusCore AI"],
            url: `${ORIGIN}/`,
            description:
              "Human-in-the-loop WhatsApp and Email AI agents for lead recovery, customer support triage, and social media workflows.",
          },
          {
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "Does Nexus Core auto-send WhatsApp or email messages without approval?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "No. Nexus Core prepares follow-ups and support replies in a human approval queue so nothing is sent to a customer until you review and approve it.",
                },
              },
              {
                "@type": "Question",
                name: "Does Nexus Core work with M-Pesa and Stripe webhooks?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. Nexus Core provides a free M-Pesa and Stripe Webhook Validator and connects payment and inquiry triggers directly into your lead recovery and support workflows.",
                },
              },
              {
                "@type": "Question",
                name: "Which AI agents are included in Nexus Core?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Nexus Core includes LeadRescue AI for recovering cold WhatsApp and email leads, Sales Assistant AI for qualification and follow-ups, SupportOps for ticket triage and escalations, and SocialOps for social media workflows.",
                },
              },
            ],
          },
        ],
      });
    } else {
      upsertJsonLd("nexus-faq-jsonld", null);
    }
  }, [pathname]);

  return null;
}