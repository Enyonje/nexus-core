import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://nexusthecore.com";
const DIST_DIR = path.resolve("dist");
const TEMPLATE_PATH = path.join(DIST_DIR, "index.html");

const ROUTES = [
    {
        path: "/",
        title: "WhatsApp & Email AI Lead Recovery with Human Approval | Nexus Core",
        description:
            "Recover lost WhatsApp & email leads and clear support tickets without sending a word until you approve. Built by Nexus Core (nexusthecore.com) with M-Pesa & Stripe webhook tools.",
        priority: "1.0",
        changefreq: "weekly",
    },
    {
        path: "/tools",
        title: "Free M-Pesa Webhook Tester & WhatsApp Sales-Leak Calculator | Nexus Core",
        description:
            "Validate M-Pesa Daraja & Stripe webhook payloads and calculate lost revenue from slow WhatsApp and email lead replies.",
        priority: "0.9",
        changefreq: "weekly",
    },
    {
        path: "/tools/webhook-validator",
        title: "Free M-Pesa & Stripe Webhook Payload Validator | Nexus Core",
        description:
            "Test and validate M-Pesa Daraja STK Push callbacks and Stripe webhook signatures in seconds before going live.",
        priority: "0.9",
        changefreq: "weekly",
    },
    {
        path: "/tools/mpesa-webhook-tester",
        title: "Free M-Pesa Daraja Callback & Webhook Tester | Nexus Core",
        description:
            "Inspect and validate M-Pesa Daraja API webhook payloads and JSON callbacks instantly with Nexus Core's free developer tool.",
        priority: "0.9",
        changefreq: "weekly",
    },
    {
        path: "/tools/sales-leak-calculator",
        title: "WhatsApp & Email Sales-Leak Calculator | Nexus Core",
        description:
            "Calculate how much revenue slow inquiry replies cost your business every month and see how fast follow-ups recover lost deals.",
        priority: "0.9",
        changefreq: "weekly",
    },
    {
        path: "/tools/whatsapp-sales-leak-calculator",
        title: "WhatsApp Lead Response Time & Sales-Leak Calculator | Nexus Core",
        description:
            "Measure monthly revenue lost to slow WhatsApp and email lead follow-ups and estimate ROI from human-approved AI recovery.",
        priority: "0.9",
        changefreq: "weekly",
    },
    {
        path: "/solutions/lead-follow-up-automation",
        title: "WhatsApp & Email Lead Follow-Up Automation with Human Approval | Nexus Core",
        description:
            "Recover cold inquiries and qualify inbound leads automatically without sending a message until you review and approve.",
        priority: "0.85",
        changefreq: "weekly",
    },
    {
        path: "/solutions/customer-support-ticketing",
        title: "AI Customer Support & Ticket Triage Workspace (SupportOps) | Nexus Core",
        description:
            "Coordinate WhatsApp and email customer support queues, automate ticket triage, and track SLA escalations in one workspace.",
        priority: "0.85",
        changefreq: "weekly",
    },
    {
        path: "/solutions/social-media-workflow",
        title: "AI Social Media Planning & Operations Workflow (SocialOps) | Nexus Core",
        description:
            "Plan, draft, and coordinate consistent social media campaigns with human approval checkpoints using SocialOps by Nexus Core.",
        priority: "0.85",
        changefreq: "weekly",
    },
    {
        path: "/agents",
        title: "AI Agents Directory: LeadRescue, Sales Assistant, SupportOps & SocialOps | Nexus Core",
        description:
            "Explore production-ready AI agents for WhatsApp lead recovery, sales follow-ups, support ticket triage, and social media workflows.",
        priority: "0.85",
        changefreq: "weekly",
    },
    {
        path: "/ai-agents",
        title: "Enterprise AI Agents with Controlled Tool Access & Approvals | Nexus Core",
        description:
            "Deploy governed AI agents with scoped permissions, human-in-the-loop approvals, and full execution visibility.",
        priority: "0.8",
        changefreq: "monthly",
    },
    {
        path: "/workflow-automation",
        title: "Business Workflow Automation for Growing Teams | Nexus Core",
        description:
            "Connect WhatsApp, email, M-Pesa, and Stripe triggers into auditable, approval-gated business workflows.",
        priority: "0.8",
        changefreq: "monthly",
    },
    {
        path: "/pricing",
        title: "Pricing & Plans | Nexus Core AI Agents & SupportOps",
        description:
            "Start free with Nexus Core. Compare monthly and annual plans for LeadRescue AI, Sales Assistant AI, SupportOps, and SocialOps.",
        priority: "0.8",
        changefreq: "monthly",
    },
    {
        path: "/blog",
        title: "Nexus Core Blog | WhatsApp Lead Recovery, AI Governance & Webhook Guides",
        description:
            "Practical guides on recovering lost WhatsApp leads, human-in-the-loop AI customer support, and M-Pesa/Stripe webhook testing.",
        priority: "0.8",
        changefreq: "weekly",
    },
];

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error("dist/index.html not found. Run `vite build` first.");
    process.exit(1);
}

const baseHtml = fs.readFileSync(TEMPLATE_PATH, "utf8");
const today = new Date().toISOString().split("T")[0];

for (const route of ROUTES) {
    const canonical = `${SITE_URL}${route.path}`;
    let html = baseHtml
        .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`)
        .replace(
            /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
            `<meta name="description" content="${escapeHtml(route.description)}" />`
        )
        .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
            `<link rel="canonical" href="${canonical}" />`
        )
        .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
            `<meta property="og:title" content="${escapeHtml(route.title)}" />`
        )
        .replace(
            /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
            `<meta property="og:description" content="${escapeHtml(route.description)}" />`
        )
        .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
            `<meta property="og:url" content="${canonical}" />`
        );

    if (route.path !== "/") {
        const outDir = path.join(DIST_DIR, route.path.replace(/^\//, ""));
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
    } else {
        fs.writeFileSync(TEMPLATE_PATH, html, "utf8");
    }
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map(
    (r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
).join("\n")}
</urlset>
`;

fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), sitemapXml, "utf8");
console.log(`Generated static SEO HTML & sitemap.xml for ${ROUTES.length} routes.`);