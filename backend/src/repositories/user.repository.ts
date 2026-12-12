import type { User } from "@prisma/client";
import { prisma } from "./prisma";

export const userRepository = {
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  create(data: Pick<User, "name" | "email" | "passwordHash" | "role">): Promise<User> {
    return prisma.user.create({ data });
  }
};
