import React from "react";
import { FileCode, Shield, Zap, KeyRound, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";

export default function ToolsIndex() {
    // JSON-LD structured data for SEO
    const structuredData = {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "Nexus Core Tools",
        "url": "https://nexusthecore.com/tools",
        "applicationCategory": "DeveloperApplication",
        "operatingSystem": "Any",
        "description": "Free developer utilities for webhook signature validation, audit log analysis, compliance checking, and CI/CD validation.",
        "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
        },
        "softwareHelp": [
            {
                "@type": "WebApplication",
                "name": "Webhook Payload & Signature Validator",
                "url": "https://nexusthecore.com/tools/webhook-validator",
                "description": "Inspect HMAC headers, verify timestamp freshness, validate JSON schemas, and detect unmasked sensitive PII in real-time."
            },
            {
                "@type": "WebApplication",
                "name": "Audit Log Analyzer",
                "url": "https://nexusthecore.com/tools/auditloganalyzer",
                "description": "Paste audit logs and instantly detect anomalies, compliance gaps, and security risks."
            },
            {
                "@type": "WebApplication",
                "name": "CI/CD Validator",
                "url": "https://nexusthecore.com/tools/cicdvalidator",
                "description": "Validate pipeline configs for secrets, SSL, and deployment hygiene."
            }
        ]
    };

    // Tools array for rendering cards
    const tools = [
        {
            name: "Webhook Payload & Signature Validator",
            description: "Test HMAC headers (Stripe, M-Pesa, GitHub), verify timestamp freshness, and inspect payload schemas.",
            icon: <KeyRound className="h-5 w-5 text-cyan-400" />,
            path: "/tools/webhook-signature-validator"
        },
        {
            name: "Sales Leak Calculator",
            description: "Estimate the potential value of unanswered enquiries and missed follow-up opportunities.",
            icon: <Zap className="h-5 w-5 text-amber-400" />,
            path: "/tools/sales-leak-calculator"
        },
        {
            name: "Audit Log Analyzer",
            description: "Paste audit logs and instantly detect anomalies, compliance gaps, and security risks.",
            icon: <FileCode className="h-5 w-5 text-indigo-400" />,
            path: "/tools/auditloganalyzer"
        },
        {
            name: "Compliance Checker",
            description: "Run automated checks against SOC2, PCI-DSS, and ISO27001 frameworks.",
            icon: <Shield className="h-5 w-5 text-emerald-400" />,
            path: "/tools/compliancechecker"
        },
        {
            name: "CI/CD Validator",
            description: "Validate your pipeline configs for secrets, SSL, and deployment hygiene.",
            icon: <Zap className="h-5 w-5 text-amber-400" />,
            path: "/tools/cicdvalidator"
        }
    ];

    return (
        <div className="min-h-screen bg-[#070a12] text-slate-100 font-sans pb-16">
            <Helmet>
                <title>Free Webhook Validator, Sales-Leak Calculator & Audit Tools</title>
                <meta
                    name="description"
                    content="Free browser-based utilities for teams and developers: validate Stripe/M-Pesa webhooks, calculate lost lead revenue, and check audit logs."
                />

                {/* Open Graph tags */}
                <meta property="og:title" content="Free Webhook Validator, Sales-Leak Calculator & Audit Tools" />
                <meta property="og:description" content="Free browser-based utilities for teams and developers: validate Stripe/M-Pesa webhooks, calculate lost lead revenue, and check audit logs." />
                <meta property="og:url" content="https://nexusthecore.com/tools" />
                <meta property="og:type" content="website" />
                <meta property="og:image" content="https://nexusthecore.com/og-tools-banner.png" />

                {/* Twitter Card tags */}
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content="Free Webhook Validator, Sales-Leak Calculator & Audit Tools" />
                <meta name="twitter:description" content="Free browser-based utilities for teams and developers: validate Stripe/M-Pesa webhooks, calculate lost lead revenue, and check audit logs." />
                <meta name="twitter:image" content="https://nexusthecore.com/og-tools-banner.png" />

                {/* JSON-LD structured data */}
                <script type="application/ld+json">
                    {JSON.stringify(structuredData)}
                </script>
            </Helmet>

            <header className="border-b border-slate-800/80 bg-[#0b0f19]/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <h1 className="text-lg font-extrabold text-white tracking-wider">NEXUS CORE TOOLS</h1>
                    <span className="text-xs text-slate-400">Free Developer Utilities</span>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                <h2 className="text-2xl font-bold text-white mb-6">Explore Tools</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tools.map((tool) => (
                        <Link
                            key={tool.name}
                            to={tool.path}
                            className="bg-[#0e1424] border border-slate-800/90 rounded-2xl p-5 shadow-xl hover:border-cyan-500/40 transition-colors flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center space-x-3 mb-3">
                                    {tool.icon}
                                    <span className="text-lg font-bold text-white">{tool.name}</span>
                                </div>
                                <p className="text-sm text-slate-400">{tool.description}</p>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="mt-8 text-xs text-slate-500 font-mono flex items-center space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span>All tools run client-side — zero server footprint.</span>
                </div>
            </main>
        </div>
    );
}