import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "../config/prisma.js";
import { requireAuth } from "../security/authMiddleware.js";

const createSchema = z.object({
  name: z.string().trim().min(2).max(60).regex(/^[\p{L}\p{N} ._'-]+$/u, "Use a simple integration name."),
});
const eventSchema = z.object({
  type: z.string().trim().min(2).max(80),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(1000).optional().default(""),
  department: z.enum(["grow", "sell", "serve", "operate"]).optional(),
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
});

const digest = (token) => crypto.createHash("sha256").update(token).digest("hex");
const safeName = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "app";

async function workspaceId(req, reply) {
  const orgId = req.user?.org_id;
  if (!orgId) {
    reply.code(409).send({ error: "BUSINESS_WORKSPACE_REQUIRED", message: "Your account is not assigned to a business workspace." });
    return null;
  }
  return orgId;
}

async function requireWorkspaceAdmin(req, reply) {
  const orgId = await workspaceId(req, reply);
  if (!orgId) return false;
  const [org, membership] = await Promise.all([
    prisma.organization.findUnique({ where: { id: orgId }, select: { owner_id: true } }),
    prisma.membership.findUnique({ where: { org_id_user_id: { org_id: orgId, user_id: req.user.id } }, select: { org_role: true } }),
  ]);
  const allowed = org?.owner_id === req.user.id || ["owner", "admin"].includes(membership?.org_role);
  if (!allowed) {
    reply.code(403).send({ error: "WORKSPACE_ADMIN_REQUIRED", message: "Only workspace owners and administrators can manage integrations." });
    return false;
  }
  return true;
}

async function authenticateIntegration(req, reply) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token.startsWith("nx_int_") || token.length < 40) {
    reply.code(401).send({ error: "INTEGRATION_TOKEN_REQUIRED" });
    return null;
  }
  const credential = await prisma.integrationCredential.findUnique({ where: { token_hash: digest(token) } });
  if (!credential || credential.revoked_at || !credential.scopes.includes("events:write")) {
    reply.code(401).send({ error: "INTEGRATION_TOKEN_INVALID" });
    return null;
  }
  await prisma.integrationCredential.update({ where: { id: credential.id }, data: { last_used_at: new Date() } });
  return credential;
}

export async function integrationsRoutes(app) {
  // List and create integration credentials. Secrets are only returned at creation time.
  app.get("/", { preHandler: [requireAuth, requireWorkspaceAdmin] }, async (req, reply) => {
    const orgId = await workspaceId(req, reply);
    if (!orgId) return;
    const items = await prisma.integrationCredential.findMany({ where: { org_id: orgId }, orderBy: { created_at: "desc" } });
    return { success: true, integrations: items.map(({ id, name, token_prefix, scopes, last_used_at, revoked_at, created_at }) => ({ id, name, tokenPrefix: token_prefix, scopes, lastUsedAt: last_used_at, revokedAt: revoked_at, createdAt: created_at })) };
  });

  app.post("/", { preHandler: [requireAuth, requireWorkspaceAdmin] }, async (req, reply) => {
    const orgId = await workspaceId(req, reply);
    if (!orgId) return;
    const parsed = createSchema.safeParse(req.body || {});
    if (!parsed.success) return reply.code(400).send({ error: "INVALID_INTEGRATION", details: parsed.error.issues.map((issue) => issue.message) });
    const name = parsed.data.name;
    const token = `nx_int_${crypto.randomBytes(32).toString("base64url")}`;
    const record = await prisma.integrationCredential.create({ data: {
      org_id: orgId,
      name,
      slug: safeName(name),
      token_prefix: token.slice(0, 14),
      token_hash: digest(token),
      scopes: ["events:write"],
      created_by: req.user.id,
    } });
    return reply.code(201).send({ success: true, integration: { id: record.id, name: record.name, tokenPrefix: record.token_prefix, scopes: record.scopes, createdAt: record.created_at }, token });
  });

  app.delete("/:id", { preHandler: [requireAuth, requireWorkspaceAdmin] }, async (req, reply) => {
    const orgId = await workspaceId(req, reply);
    if (!orgId) return;
    const result = await prisma.integrationCredential.updateMany({ where: { id: req.params.id, org_id: orgId, revoked_at: null }, data: { revoked_at: new Date() } });
    if (!result.count) return reply.code(404).send({ error: "INTEGRATION_NOT_FOUND" });
    return { success: true, revoked: true };
  });

  // Third-party products call this endpoint with an integration token. The tenant and
  // source are derived from the credential, never from caller-controlled request fields.
  app.post("/events", async (req, reply) => {
    const credential = await authenticateIntegration(req, reply);
    if (!credential) return;
    const parsed = eventSchema.safeParse(req.body || {});
    if (!parsed.success) return reply.code(400).send({ error: "INVALID_BUSINESS_EVENT", details: parsed.error.issues.map((issue) => issue.message) });
    const value = parsed.data;
    if (Buffer.byteLength(JSON.stringify(value.metadata), "utf8") > 8192) {
      return reply.code(400).send({ error: "EVENT_METADATA_TOO_LARGE", message: "Event metadata must be 8 KB or smaller." });
    }
    const event = await prisma.businessActivity.create({ data: {
      org_id: credential.org_id,
      user_id: null,
      event_type: value.type,
      title: value.title,
      description: value.description || null,
      source: `integration:${credential.slug}`,
      department: value.department || null,
      metadata: value.metadata,
    } });
    return reply.code(201).send({ success: true, event: { id: event.id, createdAt: event.created_at, source: event.source } });
  });

// Native external-provider OAuth connections. Provider secrets remain server-side;
// access/refresh tokens are encrypted before persistence.
const externalProviders = {
  google: { label: "Google Workspace", auth: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token", scopes: ["openid", "email", "profile", "https://www.googleapis.com/auth/gmail.send", "https://www.googleapis.com/auth/calendar.events", "https://www.googleapis.com/auth/drive.readonly"], client: "GOOGLE_CLIENT_ID", secret: "GOOGLE_CLIENT_SECRET" },
  microsoft: { label: "Microsoft 365", auth: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize", token: "https://login.microsoftonline.com/common/oauth2/v2.0/token", scopes: ["openid", "profile", "email", "offline_access", "User.Read", "Mail.Send", "Calendars.ReadWrite", "Files.ReadWrite"], client: "MICROSOFT_CLIENT_ID", secret: "MICROSOFT_CLIENT_SECRET" },
  slack: { label: "Slack", auth: "https://slack.com/oauth/v2/authorize", token: "https://slack.com/api/oauth.v2.access", scopes: ["chat:write", "channels:read", "users:read"], client: "SLACK_CLIENT_ID", secret: "SLACK_CLIENT_SECRET" },
  hubspot: { label: "HubSpot", auth: "https://app.hubspot.com/oauth/authorize", token: "https://api.hubapi.com/oauth/v1/token", scopes: ["crm.objects.contacts.read", "crm.objects.contacts.write", "crm.objects.deals.read", "crm.objects.deals.write"], client: "HUBSPOT_CLIENT_ID", secret: "HUBSPOT_CLIENT_SECRET" },
  salesforce: { label: "Salesforce", auth: "https://login.salesforce.com/services/oauth2/authorize", token: "https://login.salesforce.com/services/oauth2/token", scopes: ["api", "refresh_token", "openid", "email"], client: "SALESFORCE_CLIENT_ID", secret: "SALESFORCE_CLIENT_SECRET" },
  meta: { label: "WhatsApp / Meta", auth: "https://www.facebook.com/v22.0/dialog/oauth", token: "https://graph.facebook.com/v22.0/oauth/access_token", scopes: ["public_profile", "email", "business_management", "whatsapp_business_management", "whatsapp_business_messaging", "pages_show_list", "pages_messaging"], client: "META_APP_ID", secret: "META_APP_SECRET" },
};

function integrationEncryptionKey() {
  const raw = process.env.INTEGRATION_ENCRYPTION_KEY || "";
  const key = /^[a-f0-9]{64}$/i.test(raw) ? Buffer.from(raw, "hex") : Buffer.from(raw, "base64");
  if (key.length !== 32) throw new Error("INTEGRATION_ENCRYPTION_KEY must be a 32-byte base64 or 64-character hex key.");
  return key;
}
function encryptIntegrationToken(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", integrationEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}
function integrationCallbackUrl(req, provider) {
  const base = process.env.INTEGRATIONS_CALLBACK_BASE_URL || `${req.protocol}://${req.headers.host}`;
  return `${base.replace(/\/$/, "")}/api/integrations/oauth/${provider}/callback`;
}

// Catalog and connection status are scoped to the authenticated workspace.
app.get("/external", { preHandler: [requireAuth] }, async (req, reply) => {
  const orgId = await workspaceId(req, reply); if (!orgId) return;
  const rows = await prisma.externalIntegration.findMany({ where: { org_id: orgId } });
  const connected = new Map(rows.map((row) => [row.provider, row]));
  return { success: true, providers: Object.entries(externalProviders).map(([key, provider]) => {
    const row = connected.get(key);
    return { id: key, name: provider.label, configured: Boolean(process.env[provider.client] && process.env[provider.secret]), status: row?.status || "not_connected", accountName: row?.account_name || null, connectedAt: row?.created_at || null, scopes: row?.scopes || [] };
  }) };
});

app.post("/external/:provider/connect", { preHandler: [requireAuth, requireWorkspaceAdmin] }, async (req, reply) => {
  const provider = externalProviders[req.params.provider];
  if (!provider) return reply.code(404).send({ error: "UNSUPPORTED_PROVIDER" });
  const clientId = process.env[provider.client];
  if (!clientId || !process.env[provider.secret]) return reply.code(503).send({ error: "PROVIDER_NOT_CONFIGURED", message: `${provider.label} OAuth credentials have not been configured by the platform administrator.` });
  try { integrationEncryptionKey(); } catch (error) { return reply.code(503).send({ error: "INTEGRATION_ENCRYPTION_NOT_CONFIGURED", message: error.message }); }
  const orgId = await workspaceId(req, reply); if (!orgId) return;
  const state = crypto.randomBytes(32).toString("base64url");
  await prisma.integrationOAuthState.deleteMany({ where: { org_id: orgId, provider: req.params.provider } });
  await prisma.integrationOAuthState.create({ data: { org_id: orgId, user_id: req.user.id, provider: req.params.provider, state_hash: digest(state), expires_at: new Date(Date.now() + 10 * 60 * 1000) } });
  const url = new URL(provider.auth);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", integrationCallbackUrl(req, req.params.provider));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", provider.scopes.join(" "));
  url.searchParams.set("state", state);
  if (req.params.provider === "google") url.searchParams.set("access_type", "offline");
  if (req.params.provider === "google") url.searchParams.set("prompt", "consent");
  if (req.params.provider === "slack") url.searchParams.set("user_scope", "");
  return { success: true, authorizationUrl: url.toString() };
});

app.get("/oauth/:provider/callback", async (req, reply) => {
  const providerKey = req.params.provider;
  const provider = externalProviders[providerKey];
  if (!provider) return reply.code(404).send({ error: "UNSUPPORTED_PROVIDER" });
  const frontend = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
  if (req.query.error) return reply.redirect(`${frontend}/integrations?oauth_error=${encodeURIComponent(String(req.query.error).slice(0, 100))}`);
  const state = String(req.query.state || "");
  const code = String(req.query.code || "");
  if (!state || !code) return reply.code(400).send({ error: "OAUTH_CALLBACK_INVALID" });
  const saved = await prisma.integrationOAuthState.findUnique({ where: { state_hash: digest(state) } });
  if (!saved || saved.provider !== providerKey || saved.expires_at < new Date()) return reply.code(400).send({ error: "OAUTH_STATE_INVALID_OR_EXPIRED" });
  await prisma.integrationOAuthState.delete({ where: { id: saved.id } });
  const body = new URLSearchParams({ grant_type: "authorization_code", code, client_id: process.env[provider.client], client_secret: process.env[provider.secret], redirect_uri: integrationCallbackUrl(req, providerKey) });
  const tokenUrl = new URL(provider.token);
  const tokenOptions = { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" }, body };
  if (providerKey === "meta") { for (const [key, value] of body.entries()) tokenUrl.searchParams.set(key, value); tokenOptions.method = "GET"; delete tokenOptions.headers; delete tokenOptions.body; }
  const response = await fetch(tokenUrl, tokenOptions);
  const tokens = await response.json().catch(() => ({}));
  if (!response.ok || !tokens.access_token) {
    req.log.error({ provider: providerKey, status: response.status, response: { error: tokens.error, error_description: tokens.error_description } }, "External OAuth token exchange failed");
    return reply.redirect(`${frontend}/integrations?oauth_error=token_exchange_failed`);
  }
  const expiresAt = tokens.expires_in ? new Date(Date.now() + Number(tokens.expires_in) * 1000) : null;
  await prisma.externalIntegration.upsert({
    where: { org_id_provider: { org_id: saved.org_id, provider: providerKey } },
    create: { org_id: saved.org_id, provider: providerKey, access_token_enc: encryptIntegrationToken(tokens.access_token), refresh_token_enc: tokens.refresh_token ? encryptIntegrationToken(tokens.refresh_token) : null, token_expires_at: expiresAt, scopes: provider.scopes, status: "connected", metadata: providerKey === "slack" ? { teamId: tokens.team?.id || null, teamName: tokens.team?.name || null } : providerKey === "salesforce" ? { instanceUrl: tokens.instance_url || null } : {} , account_name: tokens.team?.name || tokens.user?.name || null },
    update: { access_token_enc: encryptIntegrationToken(tokens.access_token), refresh_token_enc: tokens.refresh_token ? encryptIntegrationToken(tokens.refresh_token) : undefined, token_expires_at: expiresAt, scopes: provider.scopes, status: "connected", metadata: providerKey === "slack" ? { teamId: tokens.team?.id || null, teamName: tokens.team?.name || null } : providerKey === "salesforce" ? { instanceUrl: tokens.instance_url || null } : {}, account_name: tokens.team?.name || tokens.user?.name || null },
  });
  return reply.redirect(`${frontend}/integrations?connected=${encodeURIComponent(providerKey)}`);
});

app.delete("/external/:provider", { preHandler: [requireAuth, requireWorkspaceAdmin] }, async (req, reply) => {
  const orgId = await workspaceId(req, reply); if (!orgId) return;
  const result = await prisma.externalIntegration.deleteMany({ where: { org_id: orgId, provider: req.params.provider } });
  if (!result.count) return reply.code(404).send({ error: "EXTERNAL_INTEGRATION_NOT_FOUND" });
  return { success: true, disconnected: true };
});

}
