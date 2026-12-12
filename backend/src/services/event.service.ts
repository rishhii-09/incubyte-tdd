import { mapPrismaError } from "../errors/prisma-error";
import { eventRepository } from "../repositories/event.repository";
import type { EventSearchFilters } from "../repositories/event.repository";
import type { EventInput } from "../validators/event.validators";

export const eventService = {
  async create(input: EventInput) {
    try {
      return await eventRepository.create(input);
    } catch (error) {
      throw mapPrismaError(error, {
        P2002: {
          statusCode: 409,
          message: "An event with this eventCode already exists"
        }
      });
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
      throw mapPrismaError(error, {
        P2025: { statusCode: 404, message: "Event not found" },
        P2002: {
          statusCode: 409,
          message: "An event with this eventCode already exists"
        }
      });
    }
  },

  async delete(id: string) {
    try {
      return await eventRepository.delete(id);
    } catch (error) {
      throw mapPrismaError(error, {
        P2025: { statusCode: 404, message: "Event not found" }
      });
    }
  }
};
