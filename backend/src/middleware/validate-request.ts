import type { RequestHandler } from "express";
import type { ZodTypeAny } from "zod";

export const validateBody = (schema: ZodTypeAny): RequestHandler =>
  (request, _response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      next(result.error);
      return;
    }

    request.body = result.data;
    next();
  };

export const validateQuery = (schema: ZodTypeAny): RequestHandler =>
  (request, _response, next) => {
    const result = schema.safeParse(request.query);
    if (!result.success) {
      next(result.error);
      return;
    }

    next();
  };
