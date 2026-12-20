// Sample conversations for the signup-free sandbox. Everything here is made-up demo content; nothing is sent or stored.
const s = (id, from, channel, text, chips, draft, risk = "low", riskNote = "") => ({ id, from, channel, text, chips, draft, risk, riskNote });

export const DEMO_AGENTS = [
  { key: "leadrescue", name: "LeadRescue AI", short: "LeadRescue", job: "Recovers WhatsApp and email enquiries that went quiet.",
    before: "A customer asks a question at 9pm. By morning they have bought from someone else.", after: "A reply is drafted in seconds. You approve it with one tap.",
    app: { to: "/solutions/lead-follow-up-automation", label: "How LeadRescue works" },
    scenarios: [
      s("d1", "Wanjiru", "WhatsApp", "Hey, do you deliver to Westlands today and take M-Pesa?", ["Intent: ready to buy", "Area: Westlands, inside delivery zone", "Payment: M-Pesa accepted"], "Hi Wanjiru! Yes, we deliver to Westlands today for orders confirmed before 4 pm, and you can pay with M-Pesa. What would you like to order? I'll confirm the total and delivery time."),
      s("d2", "Grace (Bright Schools)", "Email", "Hi, I asked for a quote for 40 uniforms three days ago. Are you still able to help?", ["Overdue: 3 days", "Value: high", "Earlier quote found"], "Hi Grace, sorry for the wait on your 40-uniform quote. I've attached it again, and I can hold the price until Friday while you confirm. Would a short call tomorrow help?", "high", "High-value lead: held for your approval, never auto-sent."),
      s("d3", "Brian", "WhatsApp", "Is size M back in stock?", ["Question: stock", "Product matched: linen shirt", "Low risk"], "Good news, size M is back in stock. Want me to reserve one for you? Nairobi delivery is same-day before 4 pm."),
    ] },
  { key: "sales-assistant", name: "Sales Assistant AI", short: "Sales Assistant", job: "Qualifies leads, drafts outreach and keeps your pipeline moving.",
    before: "Leads sit in a spreadsheet and follow-ups depend on someone remembering.", after: "Every lead gets a fit score and a ready-to-approve next step.",
    app: { href: "https://salesassistant.nexusthecore.com/", label: "Open the full app (separate sign-in today)" },
    scenarios: [
      s("s1", "Amani Clinics", "Web form", "We run 3 branches and need a better way to handle bookings.", ["Fit score: 86/100 (sample)", "Signal: multi-branch", "Next step: 15-minute call"], "Hi, thanks for reaching out. With three branches, the biggest win is usually one shared booking view. Would Thursday at 10 am suit for a 15-minute call?"),
      s("s2", "Kijani Foods", "Email", "(No reply. Proposal opened twice in 5 days.)", ["Engagement: opened 2 times", "Stalled: 5 days", "Intent: warm"], "Hi Joseph, I saw you had a look at the proposal. Anything I can clarify or adjust before your team decides?"),
      s("s3", "Freelance designer", "Web form", "Just me. Can I get a discount?", ["Fit score: 34/100 (sample)", "Team size: 1", "Better fit: self-serve"], "Thanks for your interest! For a solo setup, the self-serve plan is the best fit, and you can start today without a call. Here is the link.", "high", "Low fit: the agent suggests self-serve instead of spending your time."),
    ] },
  { key: "support-ops", name: "SupportOps", short: "SupportOps", job: "Triages support tickets and drafts accurate replies for your team.",
    before: "Urgent payment problems wait in the same queue as simple questions.", after: "Tickets are sorted by urgency, with a suggested reply ready to approve.",
    app: { to: "/supportops", label: "Open SupportOps" },
    scenarios: [
      s("t1", "Customer #1042", "Email", "My M-Pesa payment went through but my order still says unpaid.", ["Category: payments", "Priority: high", "Respond within 1 hour (sample SLA)"], "Hi, I'm sorry about that. Please reply with the M-Pesa confirmation code and I'll match it to your order straight away. I've also flagged this to our finance team."),
      s("t2", "Customer #1043", "WhatsApp", "How do I change my delivery address?", ["Category: how-to", "Priority: low", "Answer found in help docs"], "Sure! Open your order, tap Edit delivery details, and save the new address. If the order has already shipped, send me the new address here and I'll ask the courier."),
      s("t3", "Customer #1044", "Email", "This is the second time my order is late. I want a refund.", ["Sentiment: frustrated", "Churn risk: high", "Refund: needs manager approval"], "I'm really sorry, you should not have had to chase this twice. I've asked my manager to review a refund today, and I'll update you by 5 pm.", "high", "Refund request: routed to a manager, never auto-sent."),
    ] },
  { key: "socialops", name: "SocialOps", short: "SocialOps", job: "Plans, drafts and schedules social posts you approve first.",
    before: "Posting happens when someone has time, so the feed goes quiet.", after: "A week of drafted posts waits for your approval and goes out on schedule.",
    app: { href: "https://socialops.nexusthecore.com", label: "Open the full app (separate sign-in today)" },
    scenarios: [
      s("p1", "Content idea", "Instagram + WhatsApp Status", "New arrivals landing this Friday.", ["Channels: Instagram, WhatsApp Status", "Suggested time: Thursday evening (sample)", "Tone: friendly"], "New arrivals land this Friday. Be first to see them: reply SHOP and we'll send the lookbook."),
      s("p2", "Comment on your post", "Instagram", "Price?", ["Comment: pricing question", "Best move: reply, then continue in DM", "Low risk"], "Hi! Prices start from KES 1,800. I've sent you the full list in DM."),
      s("p3", "Weekly recap", "Facebook + LinkedIn", "Summarise what we shipped this week.", ["Source: your last 7 days of orders (sample)", "Format: short recap", "Needs your numbers"], "This week we delivered 120 orders across Nairobi and welcomed 14 new customers. Thank you for shopping with us!", "high", "Contains figures: you confirm the numbers before it posts."),
    ] },
];
export const getDemoAgent = (key) => DEMO_AGENTS.find((a) => a.key === key) || DEMO_AGENTS[0];
export const nextDemoAgent = (key) => DEMO_AGENTS[(DEMO_AGENTS.findIndex((a) => a.key === key) + 1) % DEMO_AGENTS.length];
