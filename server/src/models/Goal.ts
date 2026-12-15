import mongoose, { Schema, type Document, type Types } from "mongoose";
import type { Goal, Ticket } from "../../../shared/types.js";

const SmarterSchema = new Schema(
  {
    specific: { type: String, default: "" },
    measurable: { type: String, default: "" },
    achievable: { type: String, default: "" },
    relevant: { type: String, default: "" },
    timeBound: { type: String, default: "" },
    emotion: { type: String, default: "" },
    reviewed: { type: String, default: "" },
  },
  { _id: false }
);

const SubtaskSchema = new Schema(
  {
    text: { type: String, required: true },
    done: { type: Boolean, default: false },
  },
  { _id: false }
);

const EvidenceSchema = new Schema(
  {
    url: { type: String, default: "" },
    metric: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

const TicketSchema = new Schema<Ticket>(
  {
    id: { type: String, required: true },
    phase: { type: String, required: true },
    timeline: { type: String, default: "" },
    days: { type: Number, default: 1 },
    points: { type: Number, default: 1 },
    priority: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Backlog", "Ready", "In Progress", "In Review", "Done"],
      default: "Backlog",
    },
    title: { type: String, required: true },
    fact: { type: String, default: "" },
    smarter: { type: SmarterSchema, default: () => ({}) },
    subtasks: { type: [SubtaskSchema], default: [] },
    evidence: { type: EvidenceSchema, default: () => ({}) },
  },
  { _id: false }
);

export interface GoalDocument extends Omit<Goal, "id">, Document {
  id: string;
  userId?: Types.ObjectId;
}

const GoalSchema = new Schema<GoalDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    id: { type: String, required: true, index: true },
    title: { type: String, required: true },
    category: { type: String, default: "General" },
    accentColor: { type: String, default: "#6366f1" },
    timeframe: { type: String, default: "" },
    startDate: { type: String, default: "" },
    targetDate: { type: String, default: "" },
    prefix: { type: String, required: true },
    status: { type: String, default: "Active" },
    outcome: { type: String, default: "" },
    emotion: { type: String, default: "" },
    phases: { type: [String], default: [] },
    auditChecks: { type: Map, of: Boolean, default: () => ({}) },
    tickets: { type: [TicketSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        delete ret.__v;
        delete ret.userId;
        delete ret.createdAt;
        delete ret.updatedAt;
        if (ret.auditChecks instanceof Map) {
          ret.auditChecks = Object.fromEntries(ret.auditChecks);
        }
        return ret;
      },
    },
  }
);

GoalSchema.index({ userId: 1, id: 1 }, { unique: true });

export const GoalModel = mongoose.model<GoalDocument>("Goal", GoalSchema);
