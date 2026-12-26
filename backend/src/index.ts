import express from "express";
import mongoose from "mongoose";
import helmet from "helmet";
import cors from "cors";

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  const port = Number(process.env.PORT) || 5000;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (mongoUri.includes("<") || mongoUri.includes(">")) {
    throw new Error("MONGODB_URI contains placeholder credentials");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");

  app.listen(port, () => console.log(`API running on port ${port}`));
}

start().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to start API: ${message}`);
  process.exitCode = 1;
});
