import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = path.resolve("dist");
const origin = "https://nexusthecore.com";

const routes = [
  {
    path: "/",
    title: "Nexus Core — AI Lead Follow-Up, Support & Marketing Tools",
    description: "Recover cold leads, automate customer support tickets, and streamline social workflows with practical AI tools built for growing teams.",
    h1: "Recover leads. Organise support. Grow consistently.",
    body: "Nexus Core brings together LeadRescue for lead follow-up, SupportOps for customer support workflows and SocialOps for social media operations."
  },
  {
    path: "/ai-agents",
    title: "AI Agents for Business | Nexus Core",
    description: "Explore AI agents for business operations, workflow coordination, task execution and controlled access to business tools.",
    h1: "AI agents for business operations",
    body: "Discover how AI agents can support business tasks, coordinate workflows and work within defined permissions and approval processes."
  },
  {
    path: "/workflow-automation",
    title: "Business Workflow Automation | Nexus Core",
    description: "Coordinate multi-step business workflows with AI agents, controlled tool access, human review and execution visibility.",
    h1: "Business workflow automation with AI",
    body: "Coordinate multi-step work with AI agents while maintaining visibility into permissions, approvals and execution."
  },
  {
    path: "/agents",
    title: "Nexus Core AI Products & Agents | Available Tools",
    description: "Explore live Nexus Core products for lead recovery, customer support and social media workflow automation.",
    h1: "Explore available Nexus Core AI products",
    body: "Discover practical AI products for lead recovery, customer support and social media workflows."
  },
  {
    path: "/pricing",
    title: "Pricing — Nexus Core AI Workflow & Lead Recovery Plans",
    description: "Start free and scale with transparent monthly plans for LeadRescue, SupportOps, and SocialOps. No bloated enterprise contracts.",
    h1: "Nexus Core plans",
    body: "Explore platform plans and available options for AI agent-powered business workflows."
  },
  {
    path: "/architecture",
    title: "Nexus Core Platform Architecture",
    description: "Learn about the Nexus Core platform architecture, agent coordination, workflow execution and operational controls.",
    h1: "Nexus Core platform architecture",
    body: "Explore the platform concepts behind agent coordination, workflow execution, permissions and operational visibility."
  },
  {
    path: "/docs",
    title: "Nexus Core Documentation",
    description: "Find documentation and guidance for using Nexus Core, exploring AI agents and coordinating business workflows.",
    h1: "Nexus Core documentation",
    body: "Explore product guidance and information about Nexus Core capabilities."
  },
  {
    path: "/blog",
    title: "AI Workflow, Lead Follow-Up & Support Guides | Nexus Core",
    description: "Actionable playbooks, follow-up templates, and workflow guides to help small businesses and agencies close more leads and resolve tickets faster.",
    h1: "AI and business automation insights",
    body: "Explore articles and practical guidance about AI agents, business workflows and customer support operations."
  },
  {
    path: "/solutions/lead-follow-up-automation", title: "Lead Follow-Up Automation for Small Businesses | LeadRescue", description: "Recover unanswered enquiries with organised email and WhatsApp follow-ups. Track lead status, prepare timely messages and keep opportunities moving.", h1: "Lead follow-up automation that helps recover missed sales", body: "Learn how to identify leads that need attention, coordinate follow-ups and keep opportunities moving with LeadRescue."
  },
  {
    path: "/solutions/customer-support-ticketing", title: "Customer Support Ticket Management Software | SupportOps", description: "Organise customer enquiries, assign ticket ownership and coordinate support workflows with SupportOps by Nexus Core.", h1: "Customer support ticket management for growing teams", body: "Organise incoming support conversations, clarify ownership and coordinate escalations."
  },
  {
    path: "/solutions/social-media-workflow", title: "Social Media Workflow Management for Businesses | SocialOps", description: "Plan social content, coordinate campaigns and manage a consistent publishing workflow with SocialOps.", h1: "A more organised social media workflow", body: "Coordinate content planning, campaigns and publishing activity with SocialOps."
  },
  {
    path: "/tools/webhook-signature-validator", title: "Free Webhook Signature Validator | Nexus Core", description: "Validate webhook payload signatures and inspect request data for integration troubleshooting.", h1: "Free webhook signature validator", body: "Inspect webhook payloads and signatures for integration troubleshooting. Never paste production secrets into a public tool."
  },
  {
    path: "/tools/sales-leak-calculator", title: "Free Sales Leak Calculator | Nexus Core", description: "Estimate potential revenue lost through unanswered enquiries, slow follow-up and missed sales opportunities.", h1: "Free sales leak calculator", body: "Estimate the potential value of missed enquiries and delayed follow-up to understand where revenue may be leaking."
  },
  {
    path: "/blog/how-to-follow-up-on-unanswered-quotes", title: "How to Follow Up on Unanswered Quotes: Email & WhatsApp Templates | Nexus Core", description: "Practical follow-up timing and message templates for unanswered quotes, with email and WhatsApp examples for small businesses.", h1: "How to follow up on unanswered quotes", body: "A practical guide to following up on quotes without sounding pushy, including email and WhatsApp templates."
  },
  {
    path: "/blog/simple-lead-follow-up-system-small-business", title: "A Simple Lead Follow-Up System for Small Businesses | Nexus Core", description: "Build a simple lead follow-up process without a bloated CRM: capture enquiries, assign next actions and follow up consistently.", h1: "A simple lead follow-up system for small businesses", body: "Learn a lightweight process for capturing enquiries, tracking contact status and scheduling follow-up actions."
  },
  {
    path: "/blog/manage-whatsapp-email-support-tickets", title: "How to Manage WhatsApp and Email Customer Support Tickets | Nexus Core", description: "Learn how to organise WhatsApp and email customer enquiries into a consistent ticket workflow with clear ownership and escalation.", h1: "How to manage WhatsApp and email support tickets", body: "A practical guide to organising customer conversations across channels and managing support ownership."
  },
  {
    path: "/supportops",
    title: "AI Customer Support Software | SupportOps by Nexus Core",
    description: "Organise customer conversations, triage support tickets and coordinate team workflows with SupportOps by Nexus Core.",
    h1: "AI-assisted customer support workflows",
    body: "SupportOps helps support teams organise incoming conversations, triage tickets and coordinate follow-up across configured channels."
  },
  {
    path: "/supportops/features",
    title: "SupportOps Features | Customer Support Workflows",
    description: "Explore SupportOps features for ticket triage, team coordination, support workflows and operational visibility.",
    h1: "SupportOps features",
    body: "Explore capabilities for ticket triage, team coordination, escalation workflows and operational visibility. Availability depends on configuration and plan."
  },
  {
    path: "/supportops/pricing",
    title: "SupportOps Pricing | Plans for Support Teams",
    description: "Compare SupportOps plans for AI-assisted customer support workflows. Check current plan details and availability.",
    h1: "SupportOps plans and pricing",
    body: "Review available SupportOps plans and features. Current prices and plan availability are confirmed through the pricing service."
  },
  {
    path: "/contact",
    title: "Contact Nexus Core | Product and Sales Enquiries",
    description: "Contact Nexus Core about AI agents, business workflow automation and SupportOps customer support software.",
    h1: "Contact Nexus Core",
    body: "Contact the Nexus Core team about platform capabilities, product enquiries and business workflow requirements."
  },
  {
    path: "/careers",
    title: "Careers | Nexus Core",
    description: "Explore career opportunities and ways to work with Nexus Core.",
    h1: "Careers at Nexus Core",
    body: "Learn more about opportunities to work with Nexus Core."
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy | Nexus Core",
    description: "Read the Nexus Core privacy policy and information about data handling.",
    h1: "Nexus Core privacy policy",
    body: "Read the privacy policy for information about data handling and privacy."
  },
  {
    path: "/terms-of-service",
    title: "Terms of Service | Nexus Core",
    description: "Read the terms governing the use of Nexus Core services.",
    h1: "Nexus Core terms of service",
    body: "Review the terms and conditions applicable to Nexus Core services."
  },
  {
    path: "/tools",
    title: "Free Webhook Validator, Sales-Leak Calculator & Audit Tools",
    description: "Free browser-based utilities for teams and developers: validate Stripe/M-Pesa webhooks, calculate lost lead revenue, and check audit logs.",
    h1: "Developer and operations tools",
    body: "Explore available tools designed to support development and technology operations."
  },
  {
    path: "/tools/webhook-validator",
    title: "Webhook Validator | Nexus Core Tools",
    description: "Explore the Nexus Core webhook validator for inspecting and validating webhook requests.",
    h1: "Webhook validator",
    body: "Use the webhook validator to inspect webhook requests and support integration troubleshooting."
  },
  {
    path: "/tools/auditloganalyzer",
    title: "Audit Log Analyzer | Nexus Core Tools",
    description: "Explore the Nexus Core audit log analyzer for reviewing and investigating audit log data.",
    h1: "Audit log analyzer",
    body: "Review audit log data with the Nexus Core audit log analyzer."
  },
  { path: "/tools/webhook-signature-validator", title: "Free Webhook Signature Validator | Nexus Core", description: "Validate webhook payload signatures and inspect request data for integration troubleshooting.", h1: "Free webhook signature validator", body: "Inspect webhook payloads and signatures for integration troubleshooting. Never paste production secrets into a public tool." },
  { path: "/try", title: "Try the agents live, no signup | Nexus Core", description: "Try LeadRescue, Sales Assistant, SupportOps and SocialOps with sample conversations. Approve or edit each drafted reply without creating an account.", h1: "Try the agents live", body: "Open a sample message, then approve or edit the reply the agent drafted. No signup required." },
  { path: "/playbooks", title: "Lead recovery playbooks for e-commerce, agencies and clinics | Nexus Core", description: "Copy ready-made WhatsApp and email messages for online stores, service agencies and local clinics.", h1: "Industry playbooks", body: "Ready-made follow-up messages for e-commerce stores, service agencies and local clinics." },
  { path: "/enterprise", title: "Enterprise and custom agent builds | Nexus Core", description: "Cross-border customs compliance and custom agent builds for regulated, high-volume work.", h1: "Enterprise and custom builds", body: "Specialist agents for customs compliance and custom workflows." },
  { path: "/tools/sales-leak-calculator", title: "Free Sales Leak Calculator | Nexus Core", description: "Estimate potential revenue lost through unanswered enquiries, slow follow-up and missed sales opportunities.", h1: "Free sales leak calculator", body: "Estimate the potential value of missed enquiries and delayed follow-up." },
  { path: "/solutions/lead-follow-up-automation", title: "Lead Follow-Up Automation for Small Businesses | LeadRescue", description: "Recover unanswered enquiries with organised email and WhatsApp follow-ups. Track lead status, prepare timely messages and keep opportunities moving.", h1: "Lead follow-up automation that helps recover missed sales", body: "Identify leads that need attention, coordinate follow-ups and keep opportunities moving with LeadRescue." },
  { path: "/solutions/customer-support-ticketing", title: "Customer Support Ticket Management Software | SupportOps", description: "Organise customer enquiries, assign ticket ownership and coordinate support workflows with SupportOps by Nexus Core.", h1: "Customer support ticket management for growing teams", body: "Organise incoming support conversations, clarify ownership and coordinate escalations." },
  { path: "/solutions/social-media-workflow", title: "Social Media Workflow Management for Businesses | SocialOps", description: "Plan social content, coordinate campaigns and manage a consistent publishing workflow with SocialOps.", h1: "A more organised social media workflow", body: "Coordinate content planning, campaigns and publishing activity with SocialOps." },
];

const blogArticles = [
  {
    slug: "autonomous-ai-agent-swarms-enterprise-automation",
    title: "How AI Agents Coordinate Multi-Step Business Workflows",
    description: "Understand how AI agent orchestration, execution workers, retries and audit records support multi-step business workflow automation."
  },
  {
    slug: "ai-customer-support-automation-supportops",
    title: "Customer Support Ticket Management and Workflow Automation",
    description: "Learn how SupportOps helps teams organise support channels, manage tickets, assign conversations, monitor SLAs and coordinate customer support."
  }
];

for (const article of blogArticles) {
  routes.push({
    path: `/blog/${article.slug}`,
    title: `${article.title} | Nexus Core`,
    description: article.description,
    h1: article.title,
    body: article.description
  });
}

// Generate dedicated pages only for products marked live or beta.
// Roadmap and development listings should not be indexed as available products.
const registryDir = path.resolve("src/agents/registry");

for (const file of (await fs.readdir(registryDir)).filter((name) => name.endsWith(".agent.js")).sort()) {
  const agent = (await import(pathToFileURL(path.join(registryDir, file)).href)).default;

  if (!["live", "beta"].includes(String(agent.status).toLowerCase())) continue;

  routes.push({
    path: `/agents/${agent.slug}`,
    title: `${agent.name} | Nexus Core`,
    description: String(agent.summary || agent.name).slice(0, 155),
    h1: agent.name,
    body: String(agent.summary || agent.description || ""),
  });
}

const template = await fs.readFile(path.join(root, "index.html"), "utf8");

const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const robots = `User-agent: *
Allow: /

Disallow: /dashboard
Disallow: /insights
Disallow: /integrations
Disallow: /executions
Disallow: /goals
Disallow: /admin
Disallow: /billing
Disallow: /login
Disallow: /register
Disallow: /forgot-password
Disallow: /reset-password

Disallow: /compliance/login
Disallow: /compliance/register
Disallow: /compliance/forgot-password
Disallow: /compliance/reset-password
Disallow: /compliance/billing

Disallow: /supportops/login
Disallow: /supportops/register
Disallow: /supportops/auth
Disallow: /supportops/agent
Disallow: /supportops/admin
Disallow: /supportops/management
Disallow: /supportops/investor

Sitemap: ${origin}/sitemap.xml
`;

await fs.writeFile(path.join(root, "app.html"), template.replace(
  /<meta name="robots"[^>]*>/,
  '<meta name="robots" content="noindex, follow" />'
));

for (const route of routes) {
  const canonical = `${origin}${route.path === "/" ? "/" : route.path}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: route.title,
    description: route.description,
    url: canonical,
    isPartOf: {
      "@type": "WebSite",
      name: "Nexus Core",
      url: `${origin}/`
    }
  };

  let html = template
    .replace(/<title>.*?<\/title>/s, "")
    .replace(/<meta name="description"[^>]*>/g, "")
    .replace(/<meta name="robots"[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/g, "")
    .replace(/<meta property="og:url"[^>]*>/g, "")
    .replace(/<meta property="og:title"[^>]*>/g, "")
    .replace(/<meta property="og:description"[^>]*>/g, "")
    .replace(/<meta name="twitter:card"[^>]*>/g, "")
    .replace(/<meta name="twitter:title"[^>]*>/g, "")
    .replace(/<meta name="twitter:description"[^>]*>/g, "");

  const meta = [
    `<title>${esc(route.title)}</title>`,
    `<meta name="description" content="${esc(route.description)}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    `<link rel="canonical" href="${canonical}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    '<meta property="og:image" content="https://nexusthecore.com/og-image.png" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    '<meta name="twitter:image" content="https://nexusthecore.com/og-image.png" />',
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
  ].join("\n");

  html = html.replace("</head>", `${meta}\n</head>`);


  const output = path.join(root, route.path === "/" ? "" : route.path.slice(1), "index.html");
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, html);
}

const sitemap = routes.map(({ path: routePath }) => {
  const loc = `${origin}${routePath === "/" ? "/" : routePath}`;
  return `  <url><loc>${loc}</loc></url>`;
}).join("\n");

await fs.writeFile(
  path.join(root, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap}\n</urlset>\n`
);

await fs.writeFile(path.join(root, "robots.txt"), robots);

console.log(`Generated ${routes.length} indexable route pages, sitemap.xml and robots.txt.`);
