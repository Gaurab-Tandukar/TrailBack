import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  register,
  login,
  refresh,
  logout,
} from "../controllers/auth.controller";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

export const authRoute = Router();
authRoute.post("/register", authLimiter, register);
authRoute.post("/login", authLimiter, login);
authRoute.post("/refresh", refresh);
authRoute.post("/logout", logout);
