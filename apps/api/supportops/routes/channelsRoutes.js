// Admin-managed channel connections + public inbound webhooks.
//
// 1) Add to schema.prisma (and `channels Channel[]` on Organization), then migrate:
//
//   model Channel {
//     id             String       @id @default(uuid())
//     org_id         String
//     key            String                    // whatsapp | voice | sms | email | web | social
//     status         String       @default("connected")
//     config_enc     String                    // AES-256-GCM encrypted credentials
//     public_config  Json         @default("{}")    // non-secret fields shown back to the admin
//     webhook_token  String       @unique           // random, lives in the webhook URL
//     verify_token   String                    // WhatsApp handshake
//     last_event_at  DateTime?
//     created_at     DateTime     @default(now())
//     updated_at     DateTime     @updatedAt
//     org            Organization @relation(fields: [org_id], references: [id], onDelete: Cascade)
//     @@unique([org_id, key])
//     @@map("channels")
//   }
//
//   model InboundEvent {            // idempotency: providers retry, we must not create duplicate tickets
//     id           String   @id @default(uuid())
//     channel_id   String
//     external_id  String
//     created_at   DateTime @default(now())
//     channel      Channel  @relation(fields: [channel_id], references: [id], onDelete: Cascade)
//     @@unique([channel_id, external_id])
//     @@map("inbound_events")
//   }   (and `events InboundEvent[]` on Channel)
//
// 2) Env:  CHANNELS_ENC_KEY=$(openssl rand -base64 32)   PUBLIC_API_URL=https://api.yourdomain.com
// 3) Register: await app.register(channelsRoutes, { prefix: "/api/v1/supportops/tickets/channels" });
import crypto from "node:crypto";
import { prisma } from "../lib/deps.js";
import { guard } from "../security/entitlements.js";
import { createTicketFromInbound } from "./ticketService.js";
import { normalize, verifyMetaSignature, verifyTwilioSignature } from "./inbound.js";

const SECRETS = {
    // Phone Number ID is an identifier, not a secret. Older encrypted
    // configurations remain readable through the compatibility fallback.
    whatsapp: ["accessToken", "appSecret"],
    voice: ["authToken"],
    sms: ["apiKey"],
    email: ["accessToken", "refreshToken", "postmarkToken"], // provider OAuth or legacy Postmark
    web: [],
    social: ["pageAccessToken", "appSecret"],
};

/* ---------- encryption at rest ---------- */
const KEY = Buffer.from(process.env.CHANNELS_ENC_KEY ?? "", "base64");
const requireEncryptionKey = () => {
    if (KEY.length !== 32) {
        const error = new Error("CHANNELS_ENC_KEY must be a base64-encoded 32-byte key. Configure it before managing channels.");
        error.code = "CHANNELS_ENCRYPTION_NOT_CONFIGURED";
        throw error;
    }
};
export const encrypt = (obj) => {
    requireEncryptionKey();
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv("aes-256-gcm", KEY, iv);
    const data = Buffer.concat([c.update(JSON.stringify(obj), "utf8"), c.final()]);
    return [iv, c.getAuthTag(), data].map((b) => b.toString("base64")).join(".");
};
export const decrypt = (s) => {
    requireEncryptionKey();
    const parts = String(s ?? "").split(".");
    if (parts.length !== 3 || parts.some((part) => !part)) throw new Error("Stored channel credentials have an invalid encrypted format.");
    const [iv, tag, data] = parts.map((x) => Buffer.from(x, "base64"));
    const d = crypto.createDecipheriv("aes-256-gcm", KEY, iv);
    d.setAuthTag(tag);
    return JSON.parse(Buffer.concat([d.update(data), d.final()]).toString("utf8"));
};
const rand = (n) => crypto.randomBytes(n).toString("hex");

const OAUTH_FRONTEND = process.env.SUPPORTOPS_FRONTEND_URL || process.env.FRONTEND_URL || "https://nexus-core-chi.vercel.app";
const OAUTH_CALLBACK = process.env.CHANNELS_OAUTH_CALLBACK_URL || `${process.env.PUBLIC_API_URL || "https://nexus-core-a0px.onrender.com"}/api/v1/supportops/tickets/channels/oauth/callback`;
const oauthSecret = () => {
    const secret = process.env.CHANNELS_OAUTH_STATE_SECRET || process.env.JWT_SECRET || (KEY.length === 32 ? KEY.toString("base64") : "");
    if (!secret) throw new Error("Configure CHANNELS_OAUTH_STATE_SECRET or CHANNELS_ENC_KEY before enabling channel authorization.");
    return secret;
};
const signState = (payload) => {
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const sig = crypto.createHmac("sha256", oauthSecret()).update(body).digest("base64url");
    return `${body}.${sig}`;
};
const readState = (value) => {
    const [body, sig] = String(value || "").split(".");
    if (!body || !sig) throw new Error("Invalid authorization state.");
    const expected = crypto.createHmac("sha256", oauthSecret()).update(body).digest();
    const actual = Buffer.from(sig, "base64url");
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw new Error("Invalid authorization state signature.");
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) throw new Error("Authorization session expired. Please try again.");
    return payload;
};
const providerConfig = (provider) => {
    if (provider === "meta") return { id: process.env.META_APP_ID, secret: process.env.META_APP_SECRET };
    if (provider === "google") return { id: process.env.GOOGLE_CLIENT_ID, secret: process.env.GOOGLE_CLIENT_SECRET };
    if (provider === "microsoft") return { id: process.env.MICROSOFT_CLIENT_ID, secret: process.env.MICROSOFT_CLIENT_SECRET };
    return {};
};
const postForm = async (url, values) => {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(values), signal: AbortSignal.timeout(15000) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error_description || data.error?.message || data.error || `Provider authorization failed (${response.status}).`);
    return data;
};
const graphGet = async (path, token) => {
    const response = await fetch(`https://graph.facebook.com/v22.0/${path}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error?.message || `Meta account lookup failed (${response.status}).`);
    return data;
};


const urlFor = (row) => {
    const base = process.env.PUBLIC_API_URL || "https://nexus-core-a0px.onrender.com";
    if (["whatsapp", "social"].includes(row.key)) return `${base}/api/v1/supportops/tickets/channels/webhook/meta`;
    return `${base}/api/v1/supportops/tickets/channels/webhook/${row.key}/${row.webhook_token}`;
};

const view = (row, isAdmin) => {
    let savedSecretFields = [];
    try {
        const secrets = row.config_enc ? decrypt(row.config_enc) : {};
        savedSecretFields = (SECRETS[row.key] || []).filter(
            (key) => Boolean(secrets[key])
        );
    } catch {
        savedSecretFields = [];
    }

    return {
        key: row.key,
        connected: row.status === "connected",
        status: row.status,
        configured: Boolean(row.config_enc),
        hasCredentials: savedSecretFields.length > 0,
        savedSecretFields,
        lastEventAt: row.last_event_at,
        publicConfig: row.public_config,
        ...(isAdmin ? { webhookUrl: urlFor(row), verifyToken: ["whatsapp", "social"].includes(row.key) ? (process.env.META_VERIFY_TOKEN || "") : row.verify_token } : {}),
    };
};

// Returns false if this provider message was already processed (retry)
async function firstTime(channelId, externalId) {
    if (!externalId || !String(externalId).trim()) {
        throw new Error("INBOUND_EVENT_MISSING_EXTERNAL_ID");
    }
    try {
        await prisma.inboundEvent.create({
            data: {
                channel_id: channelId,
                external_id: String(externalId),
            },
        });
        return true;
    } catch (err) {
        if (err.code === "P2002") return false;
        throw err;
    }
}

export default async function channelsRoutes(app) {
    if (KEY.length !== 32) {
        app.log.error("CHANNELS_ENC_KEY is missing or invalid; channel credential writes are disabled until configured.");
    }

    // Keep the raw body so provider signatures can be verified
    if (app.hasContentTypeParser("application/json")) app.removeContentTypeParser("application/json");
    app.addContentTypeParser("application/json", { parseAs: "buffer" }, (req, body, done) => {
        req.rawBody = body;
        try { done(null, JSON.parse(body.toString("utf8") || "{}")); }
        catch (err) { err.statusCode = 400; done(err); }
    });

    // Twilio and Africa's Talking post form-encoded bodies
    if (app.hasContentTypeParser("application/x-www-form-urlencoded")) app.removeContentTypeParser("application/x-www-form-urlencoded");
    app.addContentTypeParser("application/x-www-form-urlencoded", { parseAs: "string" }, (req, body, done) =>
        done(null, Object.fromEntries(new URLSearchParams(body)))
    );

    const read = guard({ app: "supportops", roles: ["admin", "management", "agent"] });
    const admin = guard({ app: "supportops", roles: ["admin", "owner"] });
    const where = (req) => ({ org_id_key: { org_id: req.access.org.id, key: req.params.key } });

    /* ---------- admin API ---------- */
    /* ---------- customer-friendly provider authorization ---------- */
    app.get("/oauth/:provider/start", { preHandler: admin }, async (req, reply) => {
        try {
            const { provider } = req.params;
            const key = String(req.query?.key || "");
            const supported = { meta: ["whatsapp", "social"], google: ["email"], microsoft: ["email"] };
            if (!supported[provider]?.includes(key)) return reply.code(400).send({ error: "UNSUPPORTED_CHANNEL_PROVIDER" });
            const cfg = providerConfig(provider);
            if (!cfg.id || !cfg.secret || (provider === "meta" && !process.env.META_VERIFY_TOKEN)) return reply.code(503).send({ error: "PROVIDER_NOT_CONFIGURED", message: `${provider} authorization is not fully configured by Nexus Core yet. Contact your workspace administrator.` });
            if (!req.access.features?.includes(`channel_${key}`) && !req.access.features?.includes("all_channels")) {
                if (req.access.features) return reply.code(403).send({ error: "PLAN_UPGRADE_REQUIRED", feature: `channel_${key}` });
            }
            const state = signState({ orgId: req.access.org.id, key, provider, exp: Date.now() + 10 * 60 * 1000, nonce: rand(12) });
            let url;
            if (provider === "meta") {
                const scopes = key === "whatsapp"
                    ? "business_management,whatsapp_business_management,whatsapp_business_messaging"
                    : "pages_show_list,pages_manage_metadata,pages_messaging,instagram_basic,instagram_manage_messages";
                url = new URL("https://www.facebook.com/v22.0/dialog/oauth");
                url.search = new URLSearchParams({ client_id: cfg.id, redirect_uri: OAUTH_CALLBACK, state, response_type: "code", scope: scopes }).toString();
            } else if (provider === "google") {
                url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
                url.search = new URLSearchParams({ client_id: cfg.id, redirect_uri: OAUTH_CALLBACK, response_type: "code", access_type: "offline", prompt: "consent", include_granted_scopes: "true", scope: "openid email profile https://www.googleapis.com/auth/gmail.send", state }).toString();
            } else {
                url = new URL("https://login.microsoftonline.com/common/oauth2/v2.0/authorize");
                url.search = new URLSearchParams({ client_id: cfg.id, redirect_uri: OAUTH_CALLBACK, response_type: "code", response_mode: "query", scope: "openid profile email offline_access User.Read Mail.Send", state }).toString();
            }
            return { url: url.toString() };
        } catch (err) {
            req.log.error({ err }, "Unable to start channel authorization");
            return reply.code(500).send({ error: "CHANNEL_OAUTH_START_FAILED", message: err.message });
        }
    });

    // Provider redirects here without a user session; signed, short-lived state binds it to the workspace.
    app.get("/oauth/callback", async (req, reply) => {
        let target = new URL("/supportops/channels", OAUTH_FRONTEND);
        try {
            if (req.query?.error) throw new Error(req.query.error_description || req.query.error);
            const state = readState(req.query?.state);
            const cfg = providerConfig(state.provider);
            if (!req.query?.code || !cfg.id || !cfg.secret) throw new Error("Missing authorization code or provider configuration.");
            let secrets = {};
            let publicConfig = {};
            if (state.provider === "meta") {
                let token = await postForm("https://graph.facebook.com/v22.0/oauth/access_token", { client_id: cfg.id, client_secret: cfg.secret, redirect_uri: OAUTH_CALLBACK, code: req.query.code });
                if (token.access_token) {
                    const longToken = await fetch(`https://graph.facebook.com/v22.0/oauth/access_token?${new URLSearchParams({ grant_type: "fb_exchange_token", client_id: cfg.id, client_secret: cfg.secret, fb_exchange_token: token.access_token })}`).then(r => r.json()).catch(() => ({}));
                    token = { ...token, ...longToken, access_token: longToken.access_token || token.access_token };
                }
                secrets = { accessToken: token.access_token, appSecret: cfg.secret, tokenExpiresAt: token.expires_in ? Date.now() + Number(token.expires_in) * 1000 : null };
                if (state.key === "social") {
                    const pages = await graphGet("me/accounts?fields=id,name,access_token,instagram_business_account", token.access_token);
                    const page = pages.data?.[0];
                    if (!page?.id || !page.access_token) throw new Error("No Facebook Page was found. Give the authorized account access to a Page, then reconnect.");
                    secrets.pageAccessToken = page.access_token;
                    publicConfig = { pageId: page.id, pageName: page.name || "Facebook Page", instagramBusinessAccountId: page.instagram_business_account?.id || "" };
                    await fetch(`https://graph.facebook.com/v22.0/${page.id}/subscribed_apps?subscribed_fields=messages,messaging_postbacks`, { method: "POST", headers: { Authorization: `Bearer ${page.access_token}` } });
                } else {
                    const businesses = await graphGet("me/businesses?fields=id,name", token.access_token);
                    let phone = null;
                    for (const business of businesses.data || []) {
                        const accounts = await graphGet(`${business.id}/owned_whatsapp_business_accounts?fields=id,name`, token.access_token);
                        for (const account of accounts.data || []) {
                            const numbers = await graphGet(`${account.id}/phone_numbers?fields=id,display_phone_number,verified_name`, token.access_token);
                            if (numbers.data?.[0]) { phone = { ...numbers.data[0], businessAccountId: account.id, businessName: business.name }; break; }
                        }
                        if (phone) break;
                    }
                    if (!phone) throw new Error("No WhatsApp Business phone number was found for this Meta account. Complete WhatsApp Business setup and try again.");
                    publicConfig = { phoneNumberId: phone.id, phoneNumber: phone.display_phone_number, businessAccountId: phone.businessAccountId, businessName: phone.businessName || "" };
                    await fetch(`https://graph.facebook.com/v22.0/${phone.businessAccountId}/subscribed_apps`, { method: "POST", headers: { Authorization: `Bearer ${token.access_token}` } });
                }
            } else if (state.provider === "google") {
                const token = await postForm("https://oauth2.googleapis.com/token", { client_id: cfg.id, client_secret: cfg.secret, redirect_uri: OAUTH_CALLBACK, grant_type: "authorization_code", code: req.query.code });
                if (!token.refresh_token) throw new Error("Google did not issue a refresh token. Revoke the previous Nexus Core authorization and reconnect with consent.");
                const profile = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", { headers: { Authorization: `Bearer ${token.access_token}` } }).then(r => r.json());
                secrets = { provider: "google", accessToken: token.access_token, refreshToken: token.refresh_token || "", tokenExpiresAt: Date.now() + Number(token.expires_in || 3600) * 1000 };
                publicConfig = { provider: "google", supportAddress: profile.email || "", accountName: profile.name || "" };
            } else {
                const token = await postForm("https://login.microsoftonline.com/common/oauth2/v2.0/token", { client_id: cfg.id, client_secret: cfg.secret, redirect_uri: OAUTH_CALLBACK, grant_type: "authorization_code", code: req.query.code, scope: "openid profile email offline_access User.Read Mail.Send" });
                if (!token.refresh_token) throw new Error("Microsoft did not issue a refresh token. Reconnect and approve offline access.");
                const profile = await fetch("https://graph.microsoft.com/v1.0/me?$select=displayName,mail,userPrincipalName", { headers: { Authorization: `Bearer ${token.access_token}` } }).then(r => r.json());
                secrets = { provider: "microsoft", accessToken: token.access_token, refreshToken: token.refresh_token || "", tokenExpiresAt: Date.now() + Number(token.expires_in || 3600) * 1000 };
                publicConfig = { provider: "microsoft", supportAddress: profile.mail || profile.userPrincipalName || "", accountName: profile.displayName || "" };
            }
            if (KEY.length !== 32) throw new Error("CHANNELS_ENC_KEY is not configured on the API.");
            const existing = await prisma.channel.findUnique({ where: { org_id_key: { org_id: state.orgId, key: state.key } } });
            const row = await prisma.channel.upsert({
                where: { org_id_key: { org_id: state.orgId, key: state.key } },
                update: { config_enc: encrypt({ ...(existing?.config_enc ? decrypt(existing.config_enc) : {}), ...secrets }), public_config: { ...(existing?.public_config || {}), ...publicConfig }, status: "connected" },
                create: { org_id: state.orgId, key: state.key, config_enc: encrypt(secrets), public_config: publicConfig, webhook_token: rand(24), verify_token: rand(16), status: "connected" },
            });
            target.searchParams.set("channel", state.key);
            target.searchParams.set("connected", "1");
            target.searchParams.set("account", String(row.public_config?.supportAddress || row.public_config?.pageName || row.public_config?.phoneNumber || ""));
        } catch (err) {
            target.searchParams.set("connected", "0");
            target.searchParams.set("error", String(err.message || "Authorization failed").slice(0, 240));
        }
        return reply.redirect(target.toString());
    });

    // Workspace-friendly setup for web chat and centrally provisioned SMS/voice.
    app.post("/:key/connect", { preHandler: admin }, async (req, reply) => {
        try {
            const { key } = req.params;
            if (!['web', 'sms', 'voice'].includes(key)) return reply.code(400).send({ error: 'USE_PROVIDER_AUTHORIZATION' });
            if (KEY.length !== 32) return reply.code(503).send({ error: 'CHANNEL_ENCRYPTION_NOT_CONFIGURED' });
            if (req.access.features && !req.access.features.includes(`channel_${key}`) && !req.access.features.includes('all_channels')) return reply.code(403).send({ error: 'PLAN_UPGRADE_REQUIRED', feature: `channel_${key}` });
            const existing = await prisma.channel.findUnique({ where: where(req) });
            const pub = { ...(existing?.public_config || {}) };
            const secrets = existing?.config_enc ? decrypt(existing.config_enc) : {};
            if (key === 'web') {
                let domain = String(req.body?.domain || '').trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0].replace(/:\d+$/, '');
                if (!/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(\.([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))+$/.test(domain)) return reply.code(400).send({ error: 'INVALID_DOMAIN', message: 'Enter a valid website domain.' });
                pub.allowedDomain = domain;
            } else if (key === 'sms') {
                if (!process.env.AT_API_KEY || !process.env.AT_USERNAME || !process.env.AT_SENDER_ID) return reply.code(503).send({ error: 'SMS_PROVIDER_NOT_CONFIGURED', message: 'Nexus Core has not configured its Africa’s Talking provider account yet.' });
                const smsCheck = await fetch(`https://api.africastalking.com/version1/user?username=${encodeURIComponent(process.env.AT_USERNAME)}`, { headers: { apiKey: process.env.AT_API_KEY, Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
                const smsData = await smsCheck.json().catch(() => ({}));
                if (!smsCheck.ok || (smsData?.UserData?.status && smsData.UserData.status !== "success")) return reply.code(502).send({ error: "SMS_PROVIDER_AUTH_FAILED", message: "Nexus Core could not verify its Africa’s Talking account." });
                secrets.apiKey = process.env.AT_API_KEY; pub.username = process.env.AT_USERNAME; pub.shortcode = process.env.AT_SENDER_ID; pub.providerManaged = true;
            } else {
                if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) return reply.code(503).send({ error: 'VOICE_PROVIDER_NOT_CONFIGURED', message: 'Nexus Core has not configured its Twilio voice account yet.' });
                const phone = String(req.body?.phoneNumber || '').trim();
                if (!/^\+[1-9]\d{7,14}$/.test(phone)) return reply.code(400).send({ error: 'INVALID_PHONE_NUMBER', message: 'Enter the Twilio phone number in international format, e.g. +254700000000.' });
                secrets.authToken = process.env.TWILIO_AUTH_TOKEN; pub.accountSid = process.env.TWILIO_ACCOUNT_SID; pub.phoneNumber = phone; pub.providerManaged = true;
                const webhookToken = existing?.webhook_token || rand(24);
                const list = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/IncomingPhoneNumbers.json?PhoneNumber=${encodeURIComponent(phone)}`, { headers: { Authorization: 'Basic ' + Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64') } }).then(r => r.json());
                const number = list.incoming_phone_numbers?.[0];
                if (!number?.sid) return reply.code(400).send({ error: 'TWILIO_NUMBER_NOT_FOUND', message: 'That phone number is not available in the Nexus Core Twilio account.' });
                pub.phoneNumberSid = number.sid;
                const configured = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/IncomingPhoneNumbers/${number.sid}.json`, { method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ VoiceUrl: `${process.env.PUBLIC_API_URL || 'https://nexus-core-a0px.onrender.com'}/api/v1/supportops/tickets/channels/webhook/voice/${webhookToken}`, VoiceMethod: 'POST' }) });
                if (!configured.ok) throw new Error('Twilio could not configure this phone number webhook.');
                pub._webhookToken = webhookToken;
            }
            const webhookToken = pub._webhookToken || existing?.webhook_token || rand(24); delete pub._webhookToken;
            const row = await prisma.channel.upsert({ where: where(req), update: { config_enc: encrypt(secrets), public_config: pub, status: key === 'web' ? 'connected' : 'connected' }, create: { org_id: req.access.org.id, key, config_enc: encrypt(secrets), public_config: pub, webhook_token: webhookToken, verify_token: rand(16), status: 'connected' } });
            return view(row, true);
        } catch (err) { req.log.error({ err }, 'Channel quick connect failed'); return reply.code(500).send({ error: 'CHANNEL_CONNECT_FAILED', message: err.message }); }
    });

    app.get("/", { preHandler: read }, async (req, reply) => {
        try {
            const rows = await prisma.channel.findMany({ where: { org_id: req.access.org.id } });
            const isAdmin = req.access.appRole === "admin" || req.access.role === "admin";
            return rows.map((r) => view(r, isAdmin));
        } catch (err) {
            console.error("Failed to fetch channels:", err);
            return reply.code(500).send({ error: "CHANNELS_FETCH_ERROR", message: err.message });
        }
    });

    app.put("/:key", { preHandler: admin }, async (req, reply) => {
        try {
            if (KEY.length !== 32) {
                return reply.code(503).send({
                    error: "CHANNEL_ENCRYPTION_NOT_CONFIGURED",
                    message: "Set CHANNELS_ENC_KEY to a base64-encoded 32-byte key before saving channel credentials.",
                });
            }
            const { key } = req.params;
            if (!SECRETS[key]) return reply.code(404).send({ message: "Unknown channel" });

            // Channels check feature entitlements if configured
            if (req.access.features && !req.access.features.includes(`channel_${key}`) && !req.access.features.includes("all_channels")) {
                return reply.code(403).send({
                    error: "PLAN_UPGRADE_REQUIRED",
                    feature: `channel_${key}`,
                    message: `The ${key} channel is not included in your current plan tier.`
                });
            }

            const incoming = Object.entries(req.body?.config ?? {}).slice(0, 10);
            const existing = await prisma.channel.findUnique({ where: where(req) });
            const secrets = existing?.config_enc ? decrypt(existing.config_enc) : {};
            // Preserve existing public fields when an edit submits only some fields.
            const pub = { ...(existing?.public_config ?? {}) };

            for (const [k, v] of incoming) {
                if (typeof v !== "string" || v.length > 2000) continue;
                if (SECRETS[key].includes(k)) {
                    if (v.trim()) secrets[k] = v.trim();
                } else {
                    pub[k] = v.trim();
                }
            }

            // Saving credentials is not proof that a provider connection works.
            // Every changed configuration must pass its provider test first.
            const row = await prisma.channel.upsert({
                where: where(req),
                update: {
                    config_enc: encrypt(secrets),
                    public_config: pub,
                    status: "pending",
                    updated_at: new Date()
                },
                create: {
                    org_id: req.access.org.id,
                    key,
                    config_enc: encrypt(secrets),
                    public_config: pub,
                    webhook_token: rand(24),
                    verify_token: rand(16),
                    status: "pending"
                },
            });
            return view(row, true);
        } catch (err) {
            req.log.error({ err }, "Channel update error");
            const status = err.code === "CHANNELS_ENCRYPTION_NOT_CONFIGURED" ? 503 : 500;
            return reply.code(status).send({ error: err.code || "CHANNEL_UPDATE_FAILED", message: err.message });
        }
    });

    app.delete("/:key", { preHandler: admin }, async (req) => {
        await prisma.channel.deleteMany({ where: { org_id: req.access.org.id, key: req.params.key } });
        return { ok: true };
    });

    app.post("/:key/test", { preHandler: admin }, async (req, reply) => {
        const row = await prisma.channel.findUnique({ where: where(req) });
        if (!row) return reply.code(404).send({ ok: false, message: "Save the channel configuration first." });

        const timeout = AbortSignal.timeout(12000);
        const fail = async (message) => {
            await prisma.channel.update({
                where: { id: row.id },
                data: { status: "pending" },
            });
            return { ok: false, status: "pending", message };
        };

        try {
            const secrets = decrypt(row.config_enc);
            const config = row.public_config ?? {};
            let response;
            let message;

            switch (row.key) {
                case "whatsapp": {
                    const phoneId = config.phoneNumberId || secrets.phoneNumberId;
                    if (!phoneId || !secrets.accessToken || !secrets.appSecret)
                        return fail("Phone Number ID, access token and App Secret are required.");

                    response = await fetch(
                        `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneId)}?fields=id,display_phone_number,verified_name`,
                        { headers: { Authorization: `Bearer ${secrets.accessToken}` }, signal: timeout }
                    );
                    message = "WhatsApp Phone Number ID and access token verified.";
                    break;
                }

                case "social": {
                    if (!config.pageId || !secrets.pageAccessToken || !secrets.appSecret)
                        return fail("Page ID, Page Access Token and App Secret are required.");

                    response = await fetch(
                        `https://graph.facebook.com/v20.0/${encodeURIComponent(config.pageId)}?fields=id,name`,
                        { headers: { Authorization: `Bearer ${secrets.pageAccessToken}` }, signal: timeout }
                    );
                    message = "Meta Page credentials verified.";
                    break;
                }

                case "voice": {
                    if (!config.accountSid || !secrets.authToken || !config.phoneNumber)
                        return fail("Account SID, Auth Token and Twilio phone number are required.");

                    response = await fetch(
                        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(config.accountSid)}.json`,
                        {
                            headers: {
                                Authorization: "Basic " + Buffer.from(`${config.accountSid}:${secrets.authToken}`).toString("base64"),
                            },
                            signal: timeout,
                        }
                    );
                    message = "Twilio account credentials verified.";
                    break;
                }

                case "sms": {
                    if (!config.username || !secrets.apiKey || !config.shortcode)
                        return fail("Africa's Talking username, API key and sender ID/shortcode are required.");

                    response = await fetch(
                        `https://api.africastalking.com/version1/user?username=${encodeURIComponent(config.username)}`,
                        {
                            headers: { apiKey: secrets.apiKey, Accept: "application/json" },
                            signal: timeout,
                        }
                    );
                    message = "Africa's Talking API credentials verified.";
                    break;
                }

                case "email": {
                    if (!config.supportAddress || !secrets.postmarkToken)
                        return fail("Support address and Postmark Server Token are required.");

                    response = await fetch("https://api.postmarkapp.com/server", {
                        headers: {
                            "X-Postmark-Server-Token": secrets.postmarkToken,
                            Accept: "application/json",
                        },
                        signal: timeout,
                    });
                    message = "Postmark server token verified.";
                    break;
                }

                case "web": {
                    let domain = String(config.allowedDomain ?? "").trim().toLowerCase();
                    domain = domain.replace(/^https?:\/\//, "").split("/")[0].replace(/:\d+$/, "");
                    if (!domain || !/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(\.([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))+$/.test(domain))
                        return fail("Enter a valid website domain, for example yourcompany.com.");

                    await prisma.channel.update({
                        where: { id: row.id },
                        data: { public_config: { ...config, allowedDomain: domain }, status: "connected" },
                    });
                    return { ok: true, status: "connected", message: "Web chat is configured. Install the website widget to receive chats." };
                }

                default:
                    return fail("Unsupported channel.");
            }

            if (!response.ok) {
                // Do not return provider response bodies: they may contain sensitive details.
                return fail(`Provider verification failed (HTTP ${response.status}). Check the credentials and account permissions.`);
            }

            const data = await response.json().catch(() => ({}));

            if (row.key === "sms" && data?.UserData?.status && data.UserData.status !== "success") {
                return fail("Africa's Talking did not validate this account. Check the username and API key.");
            }

            await prisma.channel.update({
                where: { id: row.id },
                data: { status: "connected" },
            });

            return { ok: true, status: "connected", message };
        } catch (err) {
            req.log.error({ err, channel: row.key }, "Channel verification failed");
            return fail(err.name === "TimeoutError"
                ? "Provider verification timed out. Try again."
                : "Could not verify the provider connection. Check the credentials and try again.");
        }
    });

    /* ---------- shared Meta webhook: one callback serves all tenant assets ---------- */
    app.get("/webhook/meta", async (req, reply) => {
        const q = req.query ?? {};
        if (q["hub.mode"] === "subscribe" && process.env.META_VERIFY_TOKEN && q["hub.verify_token"] === process.env.META_VERIFY_TOKEN) {
            return reply.code(200).type("text/plain").send(q["hub.challenge"]);
        }
        return reply.code(403).send({ error: "INVALID_META_WEBHOOK_VERIFICATION" });
    });

    app.post("/webhook/meta", async (req, reply) => {
        if (!verifyMetaSignature(req.rawBody, req.headers["x-hub-signature-256"], process.env.META_APP_SECRET)) {
            return reply.code(401).send({ error: "UNAUTHORIZED_SIGNATURE" });
        }
        const rows = await prisma.channel.findMany({ where: { key: { in: ["whatsapp", "social"] }, status: "connected" } });
        const entries = req.body?.entry || [];
        for (const entry of entries) {
            const phoneIds = (entry.changes || []).map(change => String(change.value?.metadata?.phone_number_id || "")).filter(Boolean);
            const pageId = String(entry.id || "");
            const row = rows.find(candidate => candidate.key === "whatsapp"
                ? phoneIds.includes(String(candidate.public_config?.phoneNumberId || ""))
                : [candidate.public_config?.pageId, candidate.public_config?.instagramBusinessAccountId].some(id => String(id || "") === pageId));
            if (!row) continue;
            const payload = { object: req.body?.object, entry: [entry] };
            for (const [index, message] of normalize(row.key, payload).entries()) {
                const externalId = message.externalId ? String(message.externalId) : "fallback:" + crypto.createHash("sha256").update(JSON.stringify({ payload, message, index })).digest("hex");
                if (!(await firstTime(row.id, externalId))) continue;
                try {
                    await createTicketFromInbound({ orgId: row.org_id, channel: row.key, ...message, externalId });
                } catch (err) {
                    await prisma.inboundEvent.deleteMany({ where: { channel_id: row.id, external_id: externalId } });
                    throw err;
                }
            }
            await prisma.channel.update({ where: { id: row.id }, data: { last_event_at: new Date() } });
        }
        return reply.code(200).send({ status: "success" });
    });

    /* ---------- public inbound webhooks ---------- */
    app.get("/webhook/:key/:token", async (req, reply) => {
        const row = await prisma.channel.findFirst({
            where: { key: req.params.key, webhook_token: req.params.token, status: { in: ["pending", "connected"] } },
        });
        const q = req.query ?? {};
        if (row && ["whatsapp", "social"].includes(row.key) && q["hub.mode"] === "subscribe" && q["hub.verify_token"] === row.verify_token) {
            return reply.code(200).type("text/plain").send(q["hub.challenge"]);
        }
        return reply.code(403).send({ error: "INVALID_WEBHOOK_VERIFICATION" });
    });

    app.post("/webhook/:key/:token", async (req, reply) => {
        const row = await prisma.channel.findFirst({
            where: { key: req.params.key, webhook_token: req.params.token, status: "connected" },
        });
        if (!row) return reply.code(404).send({ error: "CHANNEL_NOT_FOUND" });
        if (row.key === "web") return reply.code(405).send({ message: "Web chat uses the active widget client API" });

        let secrets;
        try { secrets = decrypt(row.config_enc); }
        catch (err) {
            req.log.error({ err, channelId: row.id }, "Unable to decrypt channel credentials");
            return reply.code(err.code === "CHANNELS_ENCRYPTION_NOT_CONFIGURED" ? 503 : 500)
                .send({ error: err.code || "CHANNEL_CREDENTIALS_UNAVAILABLE" });
        }
        const trusted =
            row.key === "whatsapp" || row.key === "social"
                ? verifyMetaSignature(req.rawBody, req.headers["x-hub-signature-256"], secrets.appSecret)
                : row.key === "voice"
                    ? verifyTwilioSignature(urlFor(row), req.body, req.headers["x-twilio-signature"], secrets.authToken)
                    : true;

        if (!trusted) return reply.code(401).send({ error: "UNAUTHORIZED_SIGNATURE" });

        for (const [index, m] of normalize(row.key, req.body).entries()) {
            const externalId = m.externalId
                ? String(m.externalId)
                : "fallback:" + crypto.createHash("sha256")
                    .update(JSON.stringify({ payload: req.body, message: m, index }))
                    .digest("hex");

            if (!m.externalId) {
                req.log.warn({ channel: row.key }, "Inbound provider event had no message ID; using deterministic fallback.");
            }

            if (!(await firstTime(row.id, externalId))) continue;

            try {
                await createTicketFromInbound({
                    orgId: row.org_id,
                    channel: row.key,
                    ...m,
                    externalId,
                });
            } catch (err) {
                await prisma.inboundEvent.deleteMany({
                    where: { channel_id: row.id, external_id: externalId },
                });
                throw err;
            }
        }
        await prisma.channel.update({ where: { id: row.id }, data: { last_event_at: new Date() } });

        if (row.key === "voice") {
            const recordingCallback = Boolean(req.body?.RecordingUrl);
            const terminalStatus = ["completed", "busy", "no-answer", "failed", "canceled"]
                .includes(String(req.body?.CallStatus || "").toLowerCase());

            const twiml = recordingCallback
                ? `<Response><Say>Thank you. Goodbye.</Say></Response>`
                : terminalStatus
                    ? `<Response></Response>`
                    : `<Response>
                        <Say>Thank you for contacting support. Please leave your message after the tone.</Say>
                        <Record
                            maxLength="120"
                            playBeep="true"
                            method="POST"
                            action="${urlFor(row)}"
                                    />
                    </Response>`;

            return reply.code(200).type("text/xml").send(twiml);
        }
        return reply.code(200).send({ status: "success" });
    });
}