import { Router } from "express";
import { login, register } from "../controllers/auth.controller";
import { asyncHandler } from "../middleware/async-handler";
import { validateBody } from "../middleware/validate-request";
import { loginSchema, registerSchema } from "../validators/auth.validators";

export const authRouter = Router();

authRouter.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(register)
);
authRouter.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(login)
);

