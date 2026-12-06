import { requireAuth } from "../security/authMiddleware.js";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { draftPlan } from "../execution/logic.js";
import { requireFlowOpsProductAccess } from "../security/flowopsProductAccess.js";

/* ======================================================
   Goal Type Schemas
====================================================== */
const baseGoalSchema = z.object({
  goalType: z.string().min(1, "goalType is required"),
  payload: z.any(),
});

const schemasByType = {
  test: z.object({
    message: z.string().min(1, "message is required"),
  }),
  http_request: z.object({
    url: z.string().url("Valid URL required"),
    method: z.enum(["GET", "POST", "PUT", "DELETE"]).optional(),
    headers: z.record(z.string()).optional(),
    body: z.any().optional(),
  }),
  analysis: z.object({
    title: z.string().min(1, "title is required"),
    description: z.string().min(1, "description is required"),
    website: z.string().url("Valid organization website required").optional(),
  }),
  automation: z.object({
    steps: z.array(z.string().min(1)).min(1, "At least one step required"),
  }),
  ai_analysis: z.object({
    prompt: z.string().min(1, "prompt is required"),
  }),
  ai_summary: z.object({
    text: z.string().min(1, "text is required"),
  }),
  ai_plan: z.object({
    objective: z.string().min(1, "objective is required"),
  }),
};

export async function goalsRoutes(app) {

  /* DRAFT AI PLAN — generates steps for review; never executes them */
  app.post("/plan", { preHandler: requireAuth }, async (req, reply) => {
    try {
      const { goalType, payload } = req.body || {};

      if (!goalType || !payload || typeof payload !== "object") {
        return reply.code(400).send({
          error: "goalType and payload are required"
        });
      }

      const steps = await draftPlan(goalType, payload);

      if (!steps.length) {
        return reply.code(422).send({
          error: "The AI could not generate a usable plan. Please add more detail."
        });
      }

      return reply.send({ steps });
    } catch (err) {
      app.log.error({ err }, "AI plan drafting failed");

      return reply.code(500).send({
        error: err.message || "Could not draft plan"
      });
    }
  });


  /* CREATE GOAL */
  app.post("/", { preHandler: requireAuth }, async (req, reply) => {
    try {
      const userId = req.identity?.sub;
      const orgId = req.identity?.org_id;
      const { goalType, payload } = req.body;
      const settings = req.body?.settings && typeof req.body.settings === "object" ? req.body.settings : {};
      if (!userId || !orgId) {
        return reply.code(400).send({ error: "Missing userId or orgId in token" });
      }

      const baseParse = baseGoalSchema.safeParse(req.body);
      if (!baseParse.success) {
        const messages = baseParse.error?.errors?.map((e) => e.message) || ["Invalid request"];
        return reply.code(400).send({ error: messages });
      }

      const schema = schemasByType[goalType];
      if (!schema) {
        return reply.code(400).send({ error: `Unsupported goalType: ${goalType}` });
      }

      const payloadParse = schema.safeParse(payload);
      if (!payloadParse.success) {
        const messages = payloadParse.error?.errors?.map((e) => e.message) || ["Invalid payload"];
        return reply.code(400).send({ error: messages });
      }

      // ✅ Ensure title is always set
      let title = payload.title || `Untitled ${goalType} goal`;
      let description = payload.description || null;

      // For analysis goals, enforce description too
      if (goalType === "analysis" && !description) {
        return reply.code(400).send({ error: "Description is required for analysis goals" });
      }

      const agent = String(settings.agent || "flowops");
      try {
        await requireFlowOpsProductAccess({ orgId, userId, agent });
      } catch (accessError) {
        return reply.code(accessError.status || 403).send({ error: accessError.code || "PRODUCT_ACCESS_REQUIRED", message: accessError.message, ...(accessError.extra || {}) });
      }
      const storedPayload = { ...payload, settings: { ...settings, agent } };

      const result = await app.pg.query(
        `INSERT INTO goals (
         id, org_id, user_id, goal_type, title, description, goal_payload, created_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, NOW())
       RETURNING id, goal_type, title, description, goal_payload, created_at`,
        [uuidv4(), orgId, userId, goalType, title, description, JSON.stringify(storedPayload)]
      );

      try {
        await app.pg.query(
          `INSERT INTO business_activities (id, org_id, user_id, event_type, title, description, source, department, metadata, created_at)
           VALUES ($1,$2,$3,'workflow.created',$4,$5,'nexus-core','operate',$6::jsonb,NOW())`,
          [uuidv4(), orgId, userId, `Workflow created: ${title}`,
          description || `A ${goalType.replaceAll("_", " ")} workflow was added to the business workspace.`,
          JSON.stringify({ goalId: result.rows[0].id, goalType })]
        );
      } catch (activityError) {
        app.log.warn({ err: activityError }, "Business activity event could not be recorded");
      }
      return reply.code(201).send(result.rows[0]);
    } catch (err) {
      app.log.error({ err }, "Create goal failed");
      return reply.code(500).send({
        error: "Failed to create goal",
        detail: err.message,
      });
    }
  });

  /* GET USER GOALS */
  app.get("/", { preHandler: requireAuth }, async (req, reply) => {
    try {
      const userId = req.identity.sub;
      const result = await app.pg.query(
        `SELECT id, goal_type, title, description, goal_payload, created_at
         FROM goals
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [userId]
      );
      return reply.send(result.rows);
    } catch (err) {
      app.log.error({ err }, "Fetch goals failed");
      return reply.code(500).send({ error: "Failed to load goals", detail: err.message });
    }
  });

  /* GET SINGLE GOAL */
  app.get("/:id", { preHandler: requireAuth }, async (req, reply) => {
    try {
      const userId = req.identity.sub;
      const { id } = req.params;
      const result = await app.pg.query(
        `SELECT id, goal_type, title, description, goal_payload, created_at
         FROM goals
         WHERE id = $1 AND user_id = $2`,
        [id, userId]
      );

      if (!result.rows.length) {
        return reply.code(404).send({ error: "Goal not found" });
      }

      return reply.send(result.rows[0]);
    } catch (err) {
      app.log.error({ err }, "Fetch goal failed");
      return reply.code(500).send({ error: "Failed to load goal", detail: err.message });
    }
  });

  /* DELETE GOAL */
  app.delete("/:id", { preHandler: requireAuth }, async (req, reply) => {
    try {
      const userId = req.identity.sub;
      const { id } = req.params;

      const result = await app.pg.query(
        `DELETE FROM goals WHERE id = $1 AND user_id = $2 RETURNING id`,
        [id, userId]
      );

      if (!result.rows.length) {
        return reply.code(404).send({ error: "Goal not found or not owned by user" });
      }

      return { success: true, message: `Goal ${id} deleted` };
    } catch (err) {
      app.log.error({ err }, "Delete goal failed");
      return reply.code(500).send({ error: "Failed to delete goal", detail: err.message });
    }
  });
}