import { Router, type Request, type Response, type NextFunction } from "express";
import { GoalModel } from "../models/Goal.js";
import { DEFAULT_PORTFOLIO } from "../seed/defaultPortfolio.js";
import { importPortfolioSchema } from "../validation/schemas.js";
import type { AuthenticatedRequest } from "../middleware/auth.js";

export const portfolioRouter = Router();

portfolioRouter.get("/export", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const goals = await GoalModel.find({ userId }).sort({ createdAt: 1 });
    res.json({ goals: goals.map((g) => g.toJSON()) });
  } catch (err) {
    next(err);
  }
});

portfolioRouter.post("/import", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const parsed = importPortfolioSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid portfolio backup JSON", details: parsed.error.flatten() });
      return;
    }
    await GoalModel.deleteMany({ userId });
    const docs = parsed.data.goals.map((g) => ({ ...g, userId }));
    const inserted = await GoalModel.insertMany(docs);
    res.json({ goals: inserted.map((g) => g.toJSON()) });
  } catch (err) {
    next(err);
  }
});

portfolioRouter.post("/reset", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    await GoalModel.deleteMany({ userId });
    const docs = DEFAULT_PORTFOLIO.goals.map((g) => ({ ...g, userId }));
    const inserted = await GoalModel.insertMany(docs);
    res.json({ goals: inserted.map((g) => g.toJSON()) });
  } catch (err) {
    next(err);
  }
});
