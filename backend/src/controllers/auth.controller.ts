import type { Request, Response } from "express";
import { hashPassword, verifyPassword } from "../utils/passwordHash";
import { User } from "../models/user.model";
import { registerSchema } from "../validators/auth.validator";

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
