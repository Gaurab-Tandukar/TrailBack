import { Router } from "express";
import {
  register,
  login,
  refresh,
  logout,
} from "../controllers/auth.controller";
import { protect } from "../middleware/auth";

export const authRoute = Router();
authRoute.post("/register", register);
authRoute.post("/login", login);
authRoute.post("/refresh", refresh);
authRoute.post("/logout", logout);
