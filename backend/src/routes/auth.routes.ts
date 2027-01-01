import { Router } from "express";
import { register } from "../controllers/auth.controller";

export const authRoute = Router();
authRoute.post("/register", register);
