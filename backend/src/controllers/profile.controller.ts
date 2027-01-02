import type { Request, Response } from "express";
import { User } from "../models/user.model";

export async function me(_req: Request, res: Response) {
  const user = await User.findById(res.locals.userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  return res.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  });
}