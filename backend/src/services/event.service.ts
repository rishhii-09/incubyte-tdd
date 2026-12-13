import { AppError } from "../errors/app-error";
import { mapPrismaError } from "../errors/prisma-error";
import { eventRepository } from "../repositories/event.repository";
import type { EventSearchFilters } from "../repositories/event.repository";
import type { EventInput } from "../validators/event.validators";

export const eventService = {
  async create(input: EventInput) {
    try {
      return await eventRepository.create({
        ...input,
        totalSeats: input.totalSeats ?? input.seatsAvailable
      });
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
      const current = await eventRepository.findById(id);
      if (!current) {
        throw new AppError(404, "Event not found");
      }

      const seatsAlreadySold = Math.max(
        0,
        current.totalSeats - current.seatsAvailable
      );
      const minimumCapacity = seatsAlreadySold + input.seatsAvailable;
      const totalSeats =
        input.totalSeats ?? Math.max(current.totalSeats, minimumCapacity);
      if (totalSeats < minimumCapacity) {
        throw new AppError(
          400,
          "totalSeats cannot be less than seats sold plus seatsAvailable"
        );
      }

      return await eventRepository.update(id, { ...input, totalSeats });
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
