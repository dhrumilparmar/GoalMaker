import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { goalsRouter } from "./routes/goals.js";
import { portfolioRouter } from "./routes/portfolio.js";
import { authRouter } from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";
import { requireCsrf } from "./middleware/security.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

function resolveClientDist(): string | null {
  const candidates = [
    resolve(__dirname, "../../client/dist"),
    resolve(__dirname, "../../../../client/dist"),
    resolve(process.cwd(), "client/dist"),
    resolve(process.cwd(), "../client/dist"),
  ];
  for (const dir of candidates) {
    if (existsSync(join(dir, "index.html"))) {
      return dir;
    }
  }
  return null;
}

export function createApp(corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173") {
  const app = express();

  // Trust first proxy hop (e.g. Nginx/Render/Cloudflare) so req.ip reflects client IP.
  app.set("trust proxy", 1);

  // Security headers with strict script-src CSP to mitigate XSS.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", "data:"],
          objectSrc: ["'none'"],
        },
      },
    })
  );

  // Enable credentials so browser sends HttpOnly auth cookies across dev origins.
  app.use(
    cors({
      origin: corsOrigin === "*" ? true : corsOrigin,
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, service: "goalmaker-server" });
  });

  // Enforce double-submit CSRF validation on all state-changing /api requests.
  app.use("/api", requireCsrf);

  app.use("/api/auth", authRouter);
  // Protect GoalMaker data routes with authentication and per-user data scoping.
  app.use("/api/goals", requireAuth, goalsRouter);
  app.use("/api/portfolio", requireAuth, portfolioRouter);

  // Serve built React SPA from Express in production (single-origin deployment).
  if (process.env.NODE_ENV === "production") {
    const clientDist = resolveClientDist();
    if (clientDist) {
      app.use(express.static(clientDist));
      app.get("*", (req: Request, res: Response, next: NextFunction) => {
        if (req.path.startsWith("/api")) {
          next();
          return;
        }
        res.sendFile(join(clientDist, "index.html"));
      });
    }
  }

  // Global error handler: log full details server-side, return generic error to clients.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("[server-error]", err);
    const isProd = process.env.NODE_ENV === "production";
    const message =
      !isProd && err instanceof Error ? err.message : "Internal server error";
    res.status(500).json({ error: message });
  });

  return app;
}
