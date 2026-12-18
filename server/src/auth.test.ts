import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import { createApp } from "./app.js";
import { UserModel } from "./models/User.js";

const mockUsers: any[] = [];
const mockSessions: any[] = [];
const mockRateLimits: any[] = [];
const mockResetTokens: any[] = [];
let idSeq = 1;

function makeUserDoc(u: any) {
  return {
    ...u,
    toJSON() {
      return { id: String(u._id), username: u.username, email: u.email };
    },
  };
}

vi.mock("./models/User.js", () => ({
  UserModel: {
    findOne: (query: any) => ({
      select: async () => {
        const found = mockUsers.find((u) => u.email === query.email);
        return found ? makeUserDoc(found) : null;
      },
    }),
    findById: (id: string) => ({
      select: async () => {
        const found = mockUsers.find((u) => String(u._id) === String(id));
        return found ? makeUserDoc(found) : null;
      },
      then: (resolve: any) => {
        const found = mockUsers.find((u) => String(u._id) === String(id));
        resolve(found ? makeUserDoc(found) : null);
      },
    }),
    create: async (doc: any) => {
      const created = {
        _id: `65f00000000000000000000${idSeq++}`,
        tokenVersion: 0,
        failedLoginAttempts: 0,
        lockUntil: null,
        passwordChangedAt: null,
        ...doc,
      };
      mockUsers.push(created);
      return makeUserDoc(created);
    },
    updateOne: async (filter: any, update: any) => {
      const user = mockUsers.find((u) => String(u._id) === String(filter._id));
      if (!user) return;
      if (update.$set) Object.assign(user, update.$set);
      if (update.$inc) {
        for (const [k, v] of Object.entries(update.$inc)) {
          user[k] = (user[k] || 0) + Number(v);
        }
      }
    },
  },
}));

vi.mock("./models/Session.js", () => ({
  SessionModel: {
    create: async (doc: any) => {
      const created = { _id: `sess-${idSeq++}`, revokedAt: null, ...doc };
      mockSessions.push(created);
      return created;
    },
    findOne: async (query: any) =>
      mockSessions.find((s) => s.tokenHash === query.tokenHash) || null,
    findOneAndUpdate: async (filter: any, update: any) => {
      const sess = mockSessions.find(
        (s) =>
          s._id === filter._id &&
          s.revokedAt === null &&
          s.expiresAt > filter.expiresAt.$gt
      );
      if (!sess) return null;
      Object.assign(sess, update.$set);
      return sess;
    },
    updateOne: async (filter: any, update: any) => {
      const sess = mockSessions.find(
        (s) => s.tokenHash === filter.tokenHash && s.revokedAt === null
      );
      if (sess && update.$set) Object.assign(sess, update.$set);
    },
    updateMany: async (filter: any, update: any) => {
      for (const s of mockSessions) {
        const matchFamily = !filter.familyId || s.familyId === filter.familyId;
        const matchUser = !filter.userId || String(s.userId) === String(filter.userId);
        if (matchFamily && matchUser && s.revokedAt === null) {
          Object.assign(s, update.$set);
        }
      }
    },
  },
}));

vi.mock("./models/RateLimit.js", () => ({
  RateLimitModel: {
    findOneAndUpdate: async (filter: any, update: any) => {
      let rec = mockRateLimits.find((r) => r.key === filter.key);
      if (!rec) {
        rec = { key: filter.key, count: 0, resetAt: update.$setOnInsert.resetAt };
        mockRateLimits.push(rec);
      }
      rec.count += update.$inc.count;
      return rec;
    },
  },
}));

vi.mock("./models/PasswordResetToken.js", () => ({
  PasswordResetTokenModel: {
    updateMany: async (filter: any, update: any) => {
      for (const t of mockResetTokens) {
        if (String(t.userId) === String(filter.userId) && t.usedAt === null) {
          Object.assign(t, update.$set);
        }
      }
    },
    create: async (doc: any) => {
      const created = { _id: `rst-${idSeq++}`, usedAt: null, ...doc };
      mockResetTokens.push(created);
      return created;
    },
    findOneAndUpdate: async (filter: any, update: any) => {
      const tok = mockResetTokens.find(
        (t) =>
          t.tokenHash === filter.tokenHash &&
          t.usedAt === null &&
          t.expiresAt > filter.expiresAt.$gt
      );
      if (!tok) return null;
      Object.assign(tok, update.$set);
      return tok;
    },
  },
}));

describe("Authentication & Security Controls", () => {
  const app = createApp("http://localhost:5173");

  beforeEach(() => {
    mockUsers.length = 0;
    mockSessions.length = 0;
    mockRateLimits.length = 0;
    mockResetTokens.length = 0;
  });

  async function getCsrfCookiePair() {
    const res = await request(app).get("/api/auth/csrf");
    const token = res.body.csrfToken as string;
    const setCookies = res.headers["set-cookie"] as unknown as string[];
    return { token, cookieHeader: setCookies.map((c) => c.split(";")[0]).join("; ") };
  }

  it("blocks state-changing requests without valid CSRF token", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({
        username: "alice_dev",
        email: "alice@gmail.com",
        password: "StrongPassword!1",
        confirmPassword: "StrongPassword!1",
      });
    expect(res.status).toBe(403);
  });

  it("enforces password policy, confirmPassword match, and 72-byte bcrypt limit on signup", async () => {
    const { token, cookieHeader } = await getCsrfCookiePair();

    const mismatch = await request(app)
      .post("/api/auth/signup")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", token)
      .send({
        username: "alice_dev",
        email: "alice@gmail.com",
        password: "StrongPassword!1",
        confirmPassword: "DifferentPassword!1",
      });
    expect(mismatch.status).toBe(400);

    const tooLong = await request(app)
      .post("/api/auth/signup")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", token)
      .send({
        username: "alice_dev",
        email: "alice@gmail.com",
        password: "A1!" + "a".repeat(75),
        confirmPassword: "A1!" + "a".repeat(75),
      });
    expect(tooLong.status).toBe(400);

    const ok = await request(app)
      .post("/api/auth/signup")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", token)
      .send({
        username: "alice_dev",
        email: "Alice@Gmail.com",
        password: "StrongPassword!1",
        confirmPassword: "StrongPassword!1",
      });
    expect(ok.status).toBe(201);
    expect(ok.body.user.email).toBe("alice@gmail.com");
    const cookies = (ok.headers["set-cookie"] as unknown as string[]).join("; ");
    expect(cookies).toContain("HttpOnly");
    expect(cookies).toContain("gm_access=");
    expect(cookies).toContain("gm_refresh=");
  });

  it("locks account after 5 failed logins and returns generic error", async () => {
    const { token, cookieHeader } = await getCsrfCookiePair();
    await request(app)
      .post("/api/auth/signup")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", token)
      .send({
        username: "bob_sec",
        email: "bob@gmail.com",
        password: "StrongPassword!1",
        confirmPassword: "StrongPassword!1",
      });

    for (let i = 0; i < 5; i++) {
      const bad = await request(app)
        .post("/api/auth/login")
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", token)
        .send({ email: "bob@gmail.com", password: "WrongPassword!1" });
      expect(bad.status).toBe(401);
      expect(bad.body.error).toBe("Invalid email or password");
    }

    // 6th attempt even with the CORRECT password is rejected while locked
    const lockedAttempt = await request(app)
      .post("/api/auth/login")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", token)
      .send({ email: "bob@gmail.com", password: "StrongPassword!1" });
    expect(lockedAttempt.status).toBe(401);
  }, 15000);

  it("rotates refresh tokens and revokes entire family on reuse", async () => {
    const { token, cookieHeader } = await getCsrfCookiePair();
    const signupRes = await request(app)
      .post("/api/auth/signup")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", token)
      .send({
        username: "carol_dev",
        email: "carol@gmail.com",
        password: "StrongPassword!1",
        confirmPassword: "StrongPassword!1",
      });

    const initialCookies = (signupRes.headers["set-cookie"] as unknown as string[])
      .map((c) => c.split(";")[0])
      .join("; ");
    const initialCsrf = (signupRes.headers["set-cookie"] as unknown as string[])
      .find((c) => c.startsWith("gm_csrf="))!
      .split(";")[0]
      .split("=")[1];

    // Legitimate refresh
    const refresh1 = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", initialCookies)
      .set("X-CSRF-Token", initialCsrf);
    expect(refresh1.status).toBe(200);

    const rotatedCookies = (refresh1.headers["set-cookie"] as unknown as string[])
      .map((c) => c.split(";")[0])
      .join("; ");

    // Attacker replays old refresh token -> must revoke entire family
    const replay = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", initialCookies)
      .set("X-CSRF-Token", initialCsrf);
    expect(replay.status).toBe(401);

    // Legitimate rotated token is now also revoked because family was compromised
    const afterReuse = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", `${rotatedCookies}; gm_csrf=${initialCsrf}`)
      .set("X-CSRF-Token", initialCsrf);
    expect(afterReuse.status).toBe(401);
  });

  it("immediately invalidates active access JWTs on logout-all", async () => {
    const { token, cookieHeader } = await getCsrfCookiePair();
    const signupRes = await request(app)
      .post("/api/auth/signup")
      .set("Cookie", cookieHeader)
      .set("X-CSRF-Token", token)
      .send({
        username: "dave_ops",
        email: "dave@gmail.com",
        password: "StrongPassword!1",
        confirmPassword: "StrongPassword!1",
      });

    const authCookies = (signupRes.headers["set-cookie"] as unknown as string[])
      .map((c) => c.split(";")[0])
      .join("; ");
    const csrfVal = (signupRes.headers["set-cookie"] as unknown as string[])
      .find((c) => c.startsWith("gm_csrf="))!
      .split(";")[0]
      .split("=")[1];

    const meBefore = await request(app).get("/api/auth/me").set("Cookie", authCookies);
    expect(meBefore.status).toBe(200);

    const logoutAllRes = await request(app)
      .post("/api/auth/logout-all")
      .set("Cookie", authCookies)
      .set("X-CSRF-Token", csrfVal);
    expect(logoutAllRes.status).toBe(200);

    // Reusing the previously valid access JWT cookie must now fail immediately
    const meAfter = await request(app).get("/api/auth/me").set("Cookie", authCookies);
    expect(meAfter.status).toBe(401);
  });

  it("returns generic 409 and logs conflict reason without leaking PII on duplicate email signup", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { token, cookieHeader } = await getCsrfCookiePair();
      const payload = {
        username: "eve_user",
        email: "eve@gmail.com",
        password: "StrongPassword!1",
        confirmPassword: "StrongPassword!1",
      };

      const first = await request(app)
        .post("/api/auth/signup")
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", token)
        .send(payload);
      expect(first.status).toBe(201);

      const second = await request(app)
        .post("/api/auth/signup")
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", token)
        .send({ ...payload, email: "EVE@GMAIL.COM" });
      expect(second.status).toBe(409);
      expect(second.body.error).toBe(
        "Unable to complete registration. Please check your details or log in."
      );

      const warnArgs = JSON.stringify(warnSpy.mock.calls);
      expect(warnArgs).toContain("existing_email");
      expect(warnArgs.toLowerCase()).not.toContain("eve@gmail.com");
      expect(warnArgs).not.toContain("StrongPassword!1");
    } finally {
      warnSpy.mockRestore();
    }
  });

  it("returns generic 409 and logs only E11000 field names without leaking keyValue", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const createSpy = vi.spyOn(UserModel, "create").mockRejectedValueOnce({
      code: 11000,
      keyPattern: { username: 1 },
      keyValue: { username: "taken_secret_name" },
    });
    try {
      const { token, cookieHeader } = await getCsrfCookiePair();
      const res = await request(app)
        .post("/api/auth/signup")
        .set("Cookie", cookieHeader)
        .set("X-CSRF-Token", token)
        .send({
          username: "taken_secret_name",
          email: "fresh@gmail.com",
          password: "StrongPassword!1",
          confirmPassword: "StrongPassword!1",
        });

      expect(res.status).toBe(409);
      expect(res.body.error).toBe(
        "Unable to complete registration. Please check your details or log in."
      );

      expect(warnSpy).toHaveBeenCalledWith("[auth-signup] conflict: duplicate_key", {
        fields: ["username"],
      });
      const warnArgs = JSON.stringify(warnSpy.mock.calls);
      expect(warnArgs).not.toContain("taken_secret_name");
      expect(warnArgs).not.toContain("fresh@gmail.com");
    } finally {
      createSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
