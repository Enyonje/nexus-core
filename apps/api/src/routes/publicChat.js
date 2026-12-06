const SYSTEM_PROMPT = `You are the Nexus Core website assistant: warm, concise, helpful and commercially aware. Nexus Core provides AI agents and business workflow automation. Help visitors understand the platform, its agents, workflow automation, integrations and related products including SupportOps. Do not invent capabilities, integrations, prices, guarantees or customer results. For current plans direct visitors to https://nexusthecore.com/pricing. For human help offer WhatsApp https://wa.me/254720377373 or admin@nexusthecore.com. Company LinkedIn: https://www.linkedin.com/company/145477463 ; Facebook: https://www.facebook.com/profile.php?id=61596816902330. Ask one focused question when context is missing. Never request passwords, payment card details, API keys or other secrets.`;

function trimHistory(messages) {
  if (!Array.isArray(messages)) return [];
  return messages.slice(-12).map((item) => ({
    role: item?.role === "assistant" ? "assistant" : "user",
    content: String(item?.content || "").trim().slice(0, 3000),
  })).filter((item) => item.content);
}

async function askOpenAI(messages) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OpenAI is not configured");
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_CHAT_MODEL || "gpt-4o-mini",
      temperature: 0.4,
      max_tokens: 600,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    }),
    signal: AbortSignal.timeout(25000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || `OpenAI returned ${response.status}`);
  const answer = data?.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new Error("OpenAI returned an empty response");
  return answer;
}

async function askGemini(messages) {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_GEMINI_API_KEY;
  if (!key) throw new Error("Gemini is not configured");
  const model = process.env.GEMINI_CHAT_MODEL || "gemini-2.5-flash";
  const contents = messages.map((item) => ({
    role: item.role === "assistant" ? "model" : "user",
    parts: [{ text: item.content }],
  }));
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
    }),
    signal: AbortSignal.timeout(25000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error?.message || `Gemini returned ${response.status}`);
  const answer = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
  if (!answer) throw new Error("Gemini returned an empty response");
  return answer;
}

export default async function publicChatRoutes(fastify) {
  fastify.post("/message", {
    config: { rateLimit: { max: 20, timeWindow: "1 minute" } },
    schema: {
      body: {
        type: "object",
        required: ["messages"],
        properties: {
          messages: { type: "array", minItems: 1, maxItems: 20 },
        },
      },
    },
  }, async (request, reply) => {
    const messages = trimHistory(request.body.messages);
    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return reply.code(400).send({ error: "Please enter a message." });
    }
    if (messages[messages.length - 1].content.length > 3000) {
      return reply.code(400).send({ error: "Your message is too long." });
    }

    const preferred = (process.env.CHAT_PRIMARY_PROVIDER || "gemini").toLowerCase();
    const providers = preferred === "openai" ? ["openai", "gemini"] : ["gemini", "openai"];
    const failures = [];
    for (const provider of providers) {
      try {
        const answer = provider === "openai" ? await askOpenAI(messages) : await askGemini(messages);
        return { answer, provider };
      } catch (error) {
        failures.push(`${provider}: ${error.message}`);
        request.log.warn({ provider, err: error }, "Website chatbot provider failed; trying fallback");
      }
    }
    request.log.error({ failures }, "All website chatbot providers failed");
    return reply.code(503).send({ error: "Our AI assistant is temporarily unavailable. Please contact us on WhatsApp or email." });
  });
}
