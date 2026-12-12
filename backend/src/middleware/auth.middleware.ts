import type { RequestHandler } from "express";
import { JsonWebTokenError } from "jsonwebtoken";
import { AppError } from "../errors/app-error";
import { verifyAccessToken } from "../services/auth.service";

export const authenticate: RequestHandler = (request, response, next) => {
  const authorization = request.header("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  try {
    response.locals.auth = verifyAccessToken(match[1]);
    next();
  } catch (error) {
    if (error instanceof JsonWebTokenError) {
      next(new AppError(401, "Invalid or expired token"));
      return;
    }
    next(error);
  }
};

export const requireAdmin: RequestHandler = (_request, response, next) => {
  if (!response.locals.auth) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  if (response.locals.auth.role !== "ADMIN") {
    next(new AppError(403, "Administrator access required"));
    return;
  }

  next();
};
