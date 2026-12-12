import { Prisma } from "@prisma/client";
import { AppError } from "../errors/app-error";
import { eventRepository } from "../repositories/event.repository";
import type { EventSearchFilters } from "../repositories/event.repository";
import type { EventInput } from "../validators/event.validators";

const isPrismaError = (error: unknown, code: string): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

export const eventService = {
  async create(input: EventInput) {
    try {
      return await eventRepository.create(input);
    } catch (error) {
      if (isPrismaError(error, "P2002")) {
        throw new AppError(409, "An event with this eventCode already exists");
      }
      throw error;
    }
  },

  listUpcoming() {
    return eventRepository.listUpcoming();
  },

  search(filters: EventSearchFilters) {
    return eventRepository.search(filters);
  },

  async update(id: string, input: EventInput) {
    try {
      return await eventRepository.update(id, input);
    } catch (error) {
      if (isPrismaError(error, "P2025")) {
        throw new AppError(404, "Event not found");
      }
      if (isPrismaError(error, "P2002")) {
        throw new AppError(409, "An event with this eventCode already exists");
      }
      throw error;
    }
  },

  async delete(id: string) {
    try {
      return await eventRepository.delete(id);
    } catch (error) {
      if (isPrismaError(error, "P2025")) {
        throw new AppError(404, "Event not found");
      }
      throw error;
    }
  }
};
