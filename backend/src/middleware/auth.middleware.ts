import type { Request, RequestHandler } from "express";
import { JsonWebTokenError } from "jsonwebtoken";
import { AppError } from "../errors/app-error";
import { verifyAccessToken } from "../services/auth.service";
import type { AuthTokenPayload } from "../services/auth.service";

export const authenticate: RequestHandler = (request, _response, next) => {
  const authorization = request.header("authorization");
  const match = authorization?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  try {
    request.auth = verifyAccessToken(match[1]);
    next();
  } catch (error) {
    if (error instanceof JsonWebTokenError) {
      next(new AppError(401, "Invalid or expired token"));
      return;
    }
    next(error);
  }
};

export const requireAdmin: RequestHandler = (request, _response, next) => {
  if (!request.auth) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  if (request.auth.role !== "ADMIN") {
    next(new AppError(403, "Administrator access required"));
    return;
  }

  next();
};

export const getAuthenticatedUser = (request: Request): AuthTokenPayload => {
  const user = request.auth;
  if (!user) {
    throw new AppError(401, "Authentication required");
  }
  return user;
};
