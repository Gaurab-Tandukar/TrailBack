import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export const protect: RequestHandler = (req, res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Login required" });
  }

  try {
    const payload = jwt.verify(token, env.jwtAccessSecret) as jwt.JwtPayload;
    res.locals.userId = payload.sub;
    res.locals.role = payload.role;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
