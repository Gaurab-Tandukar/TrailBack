import type { Request, Response } from "express";
import { hashPassword, verifyPassword } from "../utils/passwordHash";
import { User } from "../models/user.model";
import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from "../validators/auth.validator";
import { hashToken } from "../utils/hashToken";
import { RefreshToken } from "../models/refresh.model";
import { randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export async function register(req: Request, res: Response) {
  const validated = registerSchema.safeParse(req.body);

  if (!validated.success) {
    return res.status(400).json({ errors: validated.error.issues });
  }

  const { password, ...data } = validated.data;
  const passwordHash = await hashPassword(password);

  try {
    const user = await User.create({ ...data, passwordHash });

    return res.status(201).json({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return res
        .status(409)
        .json({ error: "Email or phone already registered" });
    }
    throw error;
  }
}

export async function login(req: Request, res: Response) {
  const invalid = { error: "Invalid email or password" };
  const validated = loginSchema.safeParse(req.body);
  if (!validated.success) {
    return res.status(400).json({ error: "Invalid emain or password" });
  }

  // console.log(validated);
  const { email, password } = validated.data;

  // console.log(email);
  // console.log(password);

  const user = await User.findOne({ email: email }).select("+passwordHash");

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return res.status(401).json(invalid);
  }

  if (user.status === "suspended") {
    return res.status(403).json({ error: "Account suspended" });
  }

  const accessToken = jwt.sign(
    { sub: user.id, role: user.role },
    env.jwtAccessSecret,
    { expiresIn: "15m" },
  );

  const refreshToken = randomBytes(64).toString("hex");

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  return res.json({
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      fullName: `${user.firstName} ${user.lastName}`,
      email: user.email,
      role: user.role,
    },
  });
}

export async function refresh(req: Request, res: Response) {
  const validated = refreshSchema.safeParse(req.body);

  if (!validated.success) {
    return res.status(400).json({ error: "Refresh token required" });
  }

  // find and revoke in one step, so a token works only once
  const stored = await RefreshToken.findOneAndUpdate(
    {
      tokenHash: hashToken(validated.data.refreshToken),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    { revokedAt: new Date() },
  );

  // create a new refresh token
  const user = stored && (await User.findById(stored.userId));
  if (!user || user.status === "suspended") {
    return res.status(401).json({ error: "Please log in again" });
  }

  const accessToken = jwt.sign(
    { sub: user.id, role: user.role },
    env.jwtAccessSecret,
    { expiresIn: "15m" },
  );
  const refreshToken = randomBytes(64).toString("hex");

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  return res.json({ accessToken, refreshToken });
}

export async function logout(req: Request, res: Response) {
  const validated = refreshSchema.safeParse(req.body);
  if (!validated.success) {
    return res.status(400).json({ error: "Refresh token required" });
  }

  await RefreshToken.updateOne(
    { tokenHash: hashToken(validated.data.refreshToken), revokedAt: null },
    { revokedAt: new Date() },
  );

  return res.status(204).end();
}
