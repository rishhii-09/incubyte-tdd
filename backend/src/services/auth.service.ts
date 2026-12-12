import { Prisma } from "@prisma/client";
import { compare, hash } from "bcryptjs";
import jwt, { JsonWebTokenError } from "jsonwebtoken";
import { AppError } from "../errors/app-error";
import { userRepository } from "../repositories/user.repository";
import type { LoginInput, RegisterInput } from "../validators/auth.validators";

type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type AuthTokenPayload = {
  id: string;
  role: "USER" | "ADMIN";
};

const jwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    return secret;
  }
  if (process.env.NODE_ENV === "test") {
    return "test-only-jwt-secret";
  }
  throw new Error("JWT_SECRET must be configured");
};

const toPublicUser = ({ id, name, email, role }: PublicUser): PublicUser => ({
  id,
  name,
  email,
  role
});

const createToken = (user: PublicUser): string =>
  jwt.sign(
    { role: user.role },
    jwtSecret(),
    { subject: user.id, expiresIn: "1h" }
  );

export const authService = {
  async register(input: RegisterInput): Promise<{ user: PublicUser; token: string }> {
    const passwordHash = await hash(input.password, 10);
    let user;

    try {
      user = await userRepository.create({
        name: input.name,
        email: input.email,
        passwordHash,
        role: "USER"
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError(409, "An account with this email already exists");
      }
      throw error;
    }

    const publicUser = toPublicUser(user);
    return { user: publicUser, token: createToken(publicUser) };
  },

  async login(input: LoginInput): Promise<{ user: PublicUser; token: string }> {
    const user = await userRepository.findByEmail(input.email);
    if (!user || !(await compare(input.password, user.passwordHash))) {
      throw new AppError(401, "Invalid email or password");
    }

    const publicUser = toPublicUser(user);
    return { user: publicUser, token: createToken(publicUser) };
  },

  verifyAccessToken(token: string): AuthTokenPayload {
    const payload = jwt.verify(token, jwtSecret());
    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      (payload.role !== "USER" && payload.role !== "ADMIN")
    ) {
      throw new JsonWebTokenError("Invalid token payload");
    }

    return { id: payload.sub, role: payload.role };
  }
};

export const verifyAccessToken = authService.verifyAccessToken;
