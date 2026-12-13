import { Prisma } from "@prisma/client";
import type { Event } from "@prisma/client";
import { prisma } from "./prisma";

export type EventSearchFilters = {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
};

export const eventRepository = {
  create(data: Omit<Prisma.EventCreateInput, "bookings">): Promise<Event> {
    return prisma.event.create({ data });
  },

  findById(id: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { id } });
  },

  listUpcoming(): Promise<Event[]> {
    return prisma.event.findMany({
      where: { dateTime: { gte: new Date() } },
      orderBy: { dateTime: "asc" }
    });
  },

  search(filters: EventSearchFilters): Promise<Event[]> {
    const where: Prisma.EventWhereInput = {
      ...(filters.name && { name: { contains: filters.name } }),
      ...(filters.venue && { venue: { contains: filters.venue } }),
      ...(filters.category && { category: { contains: filters.category } }),
      ...((filters.startDate || filters.endDate) && {
        dateTime: {
          ...(filters.startDate && { gte: filters.startDate }),
          ...(filters.endDate && { lte: filters.endDate })
        }
      }),
      ...((filters.minPrice !== undefined || filters.maxPrice !== undefined) && {
        ticketPrice: {
          ...(filters.minPrice !== undefined && { gte: filters.minPrice }),
          ...(filters.maxPrice !== undefined && { lte: filters.maxPrice })
        }
      })
    };

    return prisma.event.findMany({
      where,
      orderBy: { dateTime: "asc" }
    });
  },

  update(id: string, data: Omit<Prisma.EventUpdateInput, "bookings">): Promise<Event> {
    return prisma.event.update({ where: { id }, data });
  },

  async addSeats(id: string, seats: number): Promise<Event | null> {
    return prisma.$transaction(async (transaction) => {
      const updated = await transaction.event.updateMany({
        where: { id },
        data: {
          seatsAvailable: { increment: seats },
          totalSeats: { increment: seats }
        }
      });
      if (updated.count !== 1) {
        return null;
      }

      return transaction.event.findUnique({ where: { id } });
    });
  },

  delete(id: string): Promise<Event> {
    return prisma.event.delete({ where: { id } });
  }
};
