import type { Request, RequestHandler } from "express";
import { JsonWebTokenError } from "jsonwebtoken";
import { AppError } from "../errors/app-error";
import { verifyAccessToken } from "../services/auth.service";
import type { AuthTokenPayload } from "../services/auth.service";

export const authenticate: RequestHandler = (request, _response, next) => {
  const match = request.header("authorization")?.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return next(new AppError(401, "Authentication required"));
  }

  try {
    request.auth = verifyAccessToken(match[1]);
  } catch (error) {
    return next(
      error instanceof JsonWebTokenError
        ? new AppError(401, "Invalid or expired token")
        : error
    );
  }

  next();
};

export const requireAdmin: RequestHandler = (request, _response, next) => {
  if (!request.auth) {
    return next(new AppError(401, "Authentication required"));
  }

  if (request.auth.role !== "ADMIN") {
    return next(new AppError(403, "Administrator access required"));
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
