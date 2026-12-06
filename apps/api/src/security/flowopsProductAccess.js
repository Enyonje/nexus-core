import { prisma } from "../config/prisma.js";
import { subscriptionUsable } from "./workspaceAccessRules.js";

const PRODUCT_SLUGS = {
  leadrescue: ["leadrescue"],
  "sales-assistant": ["sales-assistant", "sales-assistant-ai", "salesassistant-ai"],
  supportops: ["supportops"],
  socialops: ["socialops"],
};

/** Enforce the subscription and workspace app grant for the product FlowOps will use. */
export async function requireFlowOpsProductAccess({ orgId, userId, agent }) {
  const candidates = PRODUCT_SLUGS[agent];
  if (!candidates) return null; // FlowOps itself does not represent a downstream product.

  const app = await prisma.app.findFirst({ where: { slug: { in: candidates }, active: true } });
  if (!app) {
    const error = new Error(`The ${agent} product is not currently available in Nexus Core.`);
    error.status = 409;
    error.code = "PRODUCT_UNAVAILABLE";
    throw error;
  }

  const [subscription, grant] = await Promise.all([
    prisma.subscription.findUnique({ where: { org_id_app_id: { org_id: orgId, app_id: app.id } } }),
    prisma.appAccess.findUnique({ where: { org_id_user_id_app_id: { org_id: orgId, user_id: userId, app_id: app.id } } }),
  ]);

  if (!subscriptionUsable(subscription)) {
    const error = new Error(`An active ${app.name} subscription is required. Renew or reactivate ${app.name} to connect or run this FlowOps workflow.`);
    error.status = 403;
    error.code = "PRODUCT_SUBSCRIPTION_REQUIRED";
    error.extra = { product: app.slug, productName: app.name, action: "renew_or_reactivate" };
    throw error;
  }
  if (!grant) {
    const error = new Error(`You do not have access to ${app.name} in this workspace. Ask the workspace owner to grant access.`);
    error.status = 403;
    error.code = "PRODUCT_ACCESS_REQUIRED";
    error.extra = { product: app.slug, productName: app.name };
    throw error;
  }
  return app;
}
