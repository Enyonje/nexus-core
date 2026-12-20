import { defineAgent } from "../defineAgent.js";

export default defineAgent({
    slug: "socialops",
    name: "SocialOps",
    category: "operations",
    status: "live",
    icon: "Globe",
    accent: "purple",
    order: 4,
    summary: "Plans, drafts and schedules social posts and replies that you approve first.",
    description: "SocialOps drafts posts and comment replies for your channels and queues them for approval, so your feed stays active without anything going out unreviewed.",
    capabilities: ["Post drafting", "Comment and DM reply drafts", "Approval before publishing", "Content calendar"],
    launch: { to: "/try/socialops", label: "Try SocialOps live" },
});
