import bcrypt from "bcrypt";

const saltRound = 10;

export const hashPassword = (password: string) =>
  bcrypt.hash(password, saltRound);

export const verifyPassword = (password: string, passwordHash: string) =>
  bcrypt.compare(password, passwordHash);
