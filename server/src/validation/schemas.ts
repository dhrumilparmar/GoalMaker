import { z } from "zod";

export const ticketStatusEnum = z.enum([
  "Backlog",
  "Ready",
  "In Progress",
  "In Review",
  "Done",
]);

export const ticketPriorityEnum = z.enum(["Critical", "High", "Medium", "Low"]);

export const smarterSchema = z.object({
  specific: z.string().default(""),
  measurable: z.string().default(""),
  achievable: z.string().default(""),
  relevant: z.string().default(""),
  timeBound: z.string().default(""),
  emotion: z.string().default(""),
  reviewed: z.string().default(""),
});

export const subtaskSchema = z.object({
  text: z.string().min(1),
  done: z.boolean().default(false),
});

export const evidenceSchema = z.object({
  url: z.string().optional().default(""),
  metric: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export const createTicketSchema = z.object({
  id: z.string().optional(),
  phase: z.string().min(1),
  timeline: z.string().optional().default(""),
  days: z.number().min(0).optional().default(1),
  points: z.number().min(0).optional().default(1),
  priority: ticketPriorityEnum.optional().default("Medium"),
  status: ticketStatusEnum.optional().default("Backlog"),
  title: z.string().min(1),
  fact: z.string().optional().default(""),
  smarter: smarterSchema.partial().optional().default({}),
  subtasks: z.array(subtaskSchema).optional().default([]),
  evidence: evidenceSchema.optional().default({ url: "", metric: "", notes: "" }),
});

export const updateTicketSchema = z.object({
  id: z.string().optional(),
  phase: z.string().min(1).optional(),
  timeline: z.string().optional(),
  days: z.number().min(0).optional(),
  points: z.number().min(0).optional(),
  priority: ticketPriorityEnum.optional(),
  status: ticketStatusEnum.optional(),
  title: z.string().min(1).optional(),
  fact: z.string().optional(),
  smarter: smarterSchema.partial().optional(),
  subtasks: z.array(subtaskSchema).optional(),
  evidence: z
    .object({
      url: z.string().optional(),
      metric: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
});

export const createGoalSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  category: z.string().optional().default("General"),
  accentColor: z.string().optional().default("#6366f1"),
  timeframe: z.string().optional().default(""),
  startDate: z.string().optional().default(""),
  targetDate: z.string().optional().default(""),
  prefix: z.string().min(1).max(8),
  status: z.string().optional().default("Active"),
  outcome: z.string().optional().default(""),
  emotion: z.string().optional().default(""),
  phases: z.array(z.string()).optional().default([]),
  auditChecks: z.record(z.string(), z.boolean()).optional().default({}),
  tickets: z.array(createTicketSchema).optional().default([]),
});

export const updateGoalSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1).optional(),
  category: z.string().optional(),
  accentColor: z.string().optional(),
  timeframe: z.string().optional(),
  startDate: z.string().optional(),
  targetDate: z.string().optional(),
  prefix: z.string().min(1).max(8).optional(),
  status: z.string().optional(),
  outcome: z.string().optional(),
  emotion: z.string().optional(),
  phases: z.array(z.string()).optional(),
  auditChecks: z.record(z.string(), z.boolean()).optional(),
  tickets: z.array(createTicketSchema).optional(),
});

export const importPortfolioSchema = z.object({
  goals: z.array(createGoalSchema.extend({ id: z.string().min(1) })),
});
