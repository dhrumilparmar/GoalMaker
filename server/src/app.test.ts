import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
import { signAccessToken } from "./services/tokenService.js";

const mockGoals: Record<string, any>[] = [];
const TEST_USER_ID = "65f000000000000000000001";

function wrapDoc(g: any) {
  return {
    ...g,
    auditChecks: g.auditChecks || {},
    tickets: g.tickets || [],
    phases: g.phases || [],
    toJSON() {
      return {
        id: this.id,
        title: this.title,
        category: this.category,
        accentColor: this.accentColor,
        timeframe: this.timeframe,
        startDate: this.startDate,
        targetDate: this.targetDate,
        prefix: this.prefix,
        status: this.status,
        outcome: this.outcome,
        emotion: this.emotion,
        phases: this.phases,
        auditChecks: this.auditChecks,
        tickets: this.tickets,
      };
    },
    markModified() {},
    async save() {
      const idx = mockGoals.findIndex((x) => x.id === this.id && x.userId === this.userId);
      if (idx !== -1) {
        mockGoals[idx] = { ...this.toJSON(), userId: this.userId };
      }
      return this;
    },
  };
}

vi.mock("./models/User.js", () => ({
  UserModel: {
    findById: () => ({
      select: async () => ({ _id: TEST_USER_ID, tokenVersion: 0 }),
    }),
  },
}));

vi.mock("./models/Goal.js", () => ({
  GoalModel: {
    find: (query: { userId?: string } = {}) => ({
      sort: async () =>
        mockGoals
          .filter((g) => !query.userId || g.userId === query.userId)
          .map(wrapDoc),
    }),
    findOne: async ({ id, userId }: { id: string; userId?: string }) => {
      const found = mockGoals.find(
        (g) => g.id === id && (!userId || g.userId === userId)
      );
      return found ? wrapDoc(structuredClone(found)) : null;
    },
    create: async (doc: any) => {
      mockGoals.push(structuredClone(doc));
      return wrapDoc(doc);
    },
    findOneAndDelete: async ({ id, userId }: { id: string; userId?: string }) => {
      const idx = mockGoals.findIndex(
        (g) => g.id === id && (!userId || g.userId === userId)
      );
      if (idx === -1) return null;
      const [removed] = mockGoals.splice(idx, 1);
      return wrapDoc(removed);
    },
    deleteMany: async (query: { userId?: string } = {}) => {
      for (let i = mockGoals.length - 1; i >= 0; i--) {
        if (!query.userId || mockGoals[i].userId === query.userId) {
          mockGoals.splice(i, 1);
        }
      }
    },
    insertMany: async (docs: any[]) => {
      for (const d of docs) mockGoals.push(structuredClone(d));
      return docs.map(wrapDoc);
    },
    countDocuments: async () => mockGoals.length,
  },
}));

describe("GoalMaker Express API (Authenticated)", () => {
  const app = createApp("http://localhost:5173");
  const csrfToken = "a".repeat(64);
  let authCookie = "";

  beforeEach(() => {
    mockGoals.length = 0;
    const accessToken = signAccessToken(TEST_USER_ID, 0);
    authCookie = `gm_access=${accessToken}; gm_csrf=${csrfToken}`;
  });

  it("returns health status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it("rejects unauthenticated requests to /api/goals", async () => {
    const res = await request(app).get("/api/goals");
    expect(res.status).toBe(401);
  });

  it("creates a goal, adds a ticket with auto-ID, updates ticket & auditChecks, and deletes goal", async () => {
    const createRes = await request(app)
      .post("/api/goals")
      .set("Cookie", authCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({
        title: "Master Distributed Systems",
        prefix: "mds",
        category: "Systems",
        phases: ["Phase 1: Consensus"],
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.prefix).toBe("MDS");
    const goalId = createRes.body.id;

    const ticketRes = await request(app)
      .post(`/api/goals/${goalId}/tickets`)
      .set("Cookie", authCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({
        phase: "Phase 1: Consensus",
        title: "Implement Raft Leader Election",
        priority: "Critical",
        days: 4,
        points: 5,
      });
    expect(ticketRes.status).toBe(201);
    expect(ticketRes.body.ticket.id).toBe("MDS-101");

    const patchTicket = await request(app)
      .patch(`/api/goals/${goalId}/tickets/MDS-101`)
      .set("Cookie", authCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({
        status: "Done",
        evidence: { metric: "99.9% uptime", url: "https://github.com/example/raft" },
      });
    expect(patchTicket.status).toBe(200);
    expect(patchTicket.body.ticket.status).toBe("Done");

    const patchAudit = await request(app)
      .patch(`/api/goals/${goalId}`)
      .set("Cookie", authCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ auditChecks: { "w-1": true, "w-2": true } });
    expect(patchAudit.status).toBe(200);
    expect(patchAudit.body.auditChecks).toEqual({ "w-1": true, "w-2": true });

    const delRes = await request(app)
      .delete(`/api/goals/${goalId}`)
      .set("Cookie", authCookie)
      .set("X-CSRF-Token", csrfToken);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deleted).toBe(true);
  });

  it("resets portfolio to DEFAULT_PORTFOLIO and exports/imports JSON", async () => {
    const resetRes = await request(app)
      .post("/api/portfolio/reset")
      .set("Cookie", authCookie)
      .set("X-CSRF-Token", csrfToken);
    expect(resetRes.status).toBe(200);
    expect(resetRes.body.goals.length).toBe(1);

    const exportRes = await request(app)
      .get("/api/portfolio/export")
      .set("Cookie", authCookie);
    expect(exportRes.status).toBe(200);
    expect(exportRes.body.goals.length).toBe(1);

    const importRes = await request(app)
      .post("/api/portfolio/import")
      .set("Cookie", authCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ goals: [exportRes.body.goals[0]] });
    expect(importRes.status).toBe(200);
    expect(importRes.body.goals.length).toBe(1);
  });
});
