import { app } from "./app";
import { connectDB } from "./config/dbConfig";
import { env } from "./config/env";

import "./models/user.model";
import "./models/refresh.model";

async function start() {
  await connectDB();
  app.listen(env.port, () => console.log(`API running on port ${env.port}`));
}

start().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to start API: ${message}`);
  process.exitCode = 1;
});
