import express from "express";
import helmet from "helmet";
import cors from "cors";
import { authRoute } from "./routes/auth.routes";
import { profileRoute } from "./routes/profile.route";
import { errorHandler, notFound } from "./middleware/error";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoute);
app.use("/api/profile", profileRoute);

app.use(notFound);
app.use(errorHandler);
