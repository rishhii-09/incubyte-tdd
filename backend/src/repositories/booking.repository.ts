import { Prisma } from "@prisma/client";
import type { Booking, Event } from "@prisma/client";
import { prisma } from "./prisma";

export type BookingWithEvent = Prisma.BookingGetPayload<{
  include: { event: true };
}>;

export type NewBooking = {
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
};

export const bookingRepository = {
  findEvent(eventId: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { id: eventId } });
  },

  async createIfSeatsAvailable(data: NewBooking): Promise<Booking | null> {
    return prisma.$transaction(async (transaction) => {
      const reservation = await transaction.event.updateMany({
        where: {
          id: data.eventId,
          seatsAvailable: { gte: data.tickets }
        },
        data: { seatsAvailable: { decrement: data.tickets } }
      });

      if (reservation.count !== 1) {
        return null;
      }

      return transaction.booking.create({
        data: {
          ...data,
          status: "CONFIRMED"
        }
      });
    });
  },

  listForUser(userId: string): Promise<BookingWithEvent[]> {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: "desc" }
    });
  },

  findForCancellation(id: string): Promise<BookingWithEvent | null> {
    return prisma.booking.findUnique({
      where: { id },
      include: { event: true }
    });
  },

  async cancelConfirmed(id: string, userId: string): Promise<Booking | null> {
    return prisma.$transaction(async (transaction) => {
      const booking = await transaction.booking.findUnique({ where: { id } });
      if (!booking || booking.userId !== userId || booking.status !== "CONFIRMED") {
        return null;
      }

      const cancellation = await transaction.booking.updateMany({
        where: { id, userId, status: "CONFIRMED" },
        data: { status: "CANCELLED" }
      });
      if (cancellation.count !== 1) {
        return null;
      }

      const seatRestore = await transaction.event.updateMany({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } }
      });
      if (seatRestore.count !== 1) {
        throw new Error("The event for this booking no longer exists");
      }

      return transaction.booking.findUnique({ where: { id } });
    });
  }
};
