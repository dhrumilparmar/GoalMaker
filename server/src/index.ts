import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { seedIfEmpty } from "./seed/defaultPortfolio.js";

const PORT = Number(process.env.PORT) || 4000;
const MONGODB_URI = process.env.MONGODB_URI || "";

async function start() {
  await connectDB(MONGODB_URI);
  await seedIfEmpty();

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`GoalMaker server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
