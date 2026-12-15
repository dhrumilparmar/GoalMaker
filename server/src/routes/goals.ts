import { Router, type Request, type Response, type NextFunction } from "express";
import { GoalModel } from "../models/Goal.js";
import {
  createGoalSchema,
  updateGoalSchema,
  createTicketSchema,
  updateTicketSchema,
} from "../validation/schemas.js";
import type { Ticket } from "../../../shared/types.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

export const goalsRouter = Router();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

function nextTicketId(prefix: string, tickets: Ticket[]): string {
  let maxNum = 100;
  const re = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-(\\d+)$`, "i");
  for (const t of tickets) {
    const m = t.id.match(re);
    if (m) {
      const n = Number(m[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix.toUpperCase()}-${maxNum + 1}`;
}

goalsRouter.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const goals = await GoalModel.find({ userId }).sort({ createdAt: 1 });
    res.json({ goals: goals.map((g) => g.toJSON()) });
  } catch (err) {
    next(err);
  }
});

goalsRouter.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const goal = await GoalModel.findOne({ id: req.params.id, userId });
    if (!goal) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }
    res.json(goal.toJSON());
  } catch (err) {
    next(err);
  }
});

goalsRouter.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createGoalSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid goal payload", details: parsed.error.flatten() });
      return;
    }
    const userId = (req as AuthenticatedRequest).userId;
    const data = parsed.data;
    const baseId = data.id || slugify(data.title) || `goal-${Date.now()}`;
    const existing = await GoalModel.findOne({ id: baseId, userId });
    const id = existing ? `${baseId}-${Date.now().toString().slice(-4)}` : baseId;

    const created = await GoalModel.create({
      ...data,
      userId,
      id,
      prefix: data.prefix.toUpperCase(),
    });
    res.status(201).json(created.toJSON());
  } catch (err) {
    next(err);
  }
});

goalsRouter.patch("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = updateGoalSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid goal update", details: parsed.error.flatten() });
      return;
    }
    const userId = (req as AuthenticatedRequest).userId;
    const goal = await GoalModel.findOne({ id: req.params.id, userId });
    if (!goal) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }
    Object.assign(goal, parsed.data);
    await goal.save();
    res.json(goal.toJSON());
  } catch (err) {
    next(err);
  }
});

goalsRouter.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const deleted = await GoalModel.findOneAndDelete({ id: req.params.id, userId });
    if (!deleted) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

goalsRouter.post("/:id/tickets", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createTicketSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid ticket payload", details: parsed.error.flatten() });
      return;
    }
    const userId = (req as AuthenticatedRequest).userId;
    const goal = await GoalModel.findOne({ id: req.params.id, userId });
    if (!goal) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }
    const data = parsed.data;
    const ticket: Ticket = {
      id: data.id || nextTicketId(goal.prefix, goal.tickets),
      phase: data.phase,
      timeline: data.timeline,
      days: data.days,
      points: data.points,
      priority: data.priority,
      status: data.status,
      title: data.title,
      fact: data.fact,
      smarter: {
        specific: data.smarter.specific ?? "",
        measurable: data.smarter.measurable ?? "",
        achievable: data.smarter.achievable ?? "",
        relevant: data.smarter.relevant ?? "",
        timeBound: data.smarter.timeBound ?? "",
        emotion: data.smarter.emotion ?? "",
        reviewed: data.smarter.reviewed ?? "",
      },
      subtasks: data.subtasks,
      evidence: data.evidence,
    };
    goal.tickets.push(ticket);
    if (!goal.phases.includes(ticket.phase)) {
      goal.phases.push(ticket.phase);
    }
    await goal.save();
    res.status(201).json({ ticket, goal: goal.toJSON() });
  } catch (err) {
    next(err);
  }
});

goalsRouter.patch(
  "/:id/tickets/:ticketId",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateTicketSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid ticket update", details: parsed.error.flatten() });
        return;
      }
      const userId = (req as AuthenticatedRequest).userId;
      const goal = await GoalModel.findOne({ id: req.params.id, userId });
      if (!goal) {
        res.status(404).json({ error: "Goal not found" });
        return;
      }
      const idx = goal.tickets.findIndex((t) => t.id === req.params.ticketId);
      if (idx === -1) {
        res.status(404).json({ error: "Ticket not found" });
        return;
      }
      const rawCurrent = goal.tickets[idx] as unknown as {
        toObject?: () => Record<string, unknown>;
      };
      const current =
        typeof rawCurrent.toObject === "function"
          ? rawCurrent.toObject()
          : { ...(goal.tickets[idx] as unknown as Record<string, unknown>) };
      const patch = parsed.data;
      goal.tickets[idx] = {
        ...current,
        ...patch,
        smarter: patch.smarter
          ? { ...((current.smarter as Record<string, unknown>) || {}), ...patch.smarter }
          : current.smarter,
        evidence: patch.evidence
          ? { ...((current.evidence as Record<string, unknown>) || {}), ...patch.evidence }
          : current.evidence,
      } as (typeof goal.tickets)[number];
      goal.markModified("tickets");
      await goal.save();
      res.json({ ticket: goal.tickets[idx], goal: goal.toJSON() });
    } catch (err) {
      next(err);
    }
  }
);

goalsRouter.delete(
  "/:id/tickets/:ticketId",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      const goal = await GoalModel.findOne({ id: req.params.id, userId });
      if (!goal) {
        res.status(404).json({ error: "Goal not found" });
        return;
      }
      const before = goal.tickets.length;
      goal.tickets = goal.tickets.filter((t) => t.id !== req.params.ticketId);
      if (goal.tickets.length === before) {
        res.status(404).json({ error: "Ticket not found" });
        return;
      }
      await goal.save();
      res.json({ deleted: true, ticketId: req.params.ticketId, goal: goal.toJSON() });
    } catch (err) {
      next(err);
    }
  }
);
