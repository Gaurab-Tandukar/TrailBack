import { Router } from "express";
import { protect } from "../middleware/auth";
import { me } from "../controllers/profile.controller";

export const profileRoute = Router();
profileRoute.get("/me", protect, me);
