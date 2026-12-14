import type { AuthTokenPayload } from "../services/auth.service";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthTokenPayload;
    }
  }
}

export {};

