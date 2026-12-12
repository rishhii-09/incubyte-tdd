import { Prisma } from "@prisma/client";
import { AppError } from "./app-error";

type PrismaErrorMapping = {
  statusCode: number;
  message: string;
};

type PrismaErrorMappings = Readonly<Partial<Record<string, PrismaErrorMapping>>>;

export const mapPrismaError = (
  error: unknown,
  mappings: PrismaErrorMappings
): unknown => {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return error;
  }

  const mapping = mappings[error.code];
  return mapping ? new AppError(mapping.statusCode, mapping.message) : error;
};
