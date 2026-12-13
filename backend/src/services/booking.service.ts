import { AppError } from "../errors/app-error";
import { bookingRepository } from "../repositories/booking.repository";
import { eventRepository } from "../repositories/event.repository";
import type { Booking, Event } from "@prisma/client";

export const bookingService = {
  async bookEvent(eventId: string, userId: string, tickets: number): Promise<Booking> {
    if (!Number.isInteger(tickets) || tickets < 1) {
      throw new AppError(400, "Ticket count must be a positive whole number");
    }

    const event = await bookingRepository.findEvent(eventId);
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.dateTime <= new Date()) {
      throw new AppError(400, "Bookings are not available after the event starts");
    }

    const booking = await bookingRepository.createIfSeatsAvailable({
      eventId,
      userId,
      tickets,
      totalPrice: event.ticketPrice * tickets
    });
    if (!booking) {
      throw new AppError(400, "Not enough seats are available");
    }
    return booking;
  },

  listForUser(userId: string) {
    return bookingRepository.listForUser(userId);
  },

  async cancelBooking(id: string, userId: string): Promise<Booking> {
    const booking = await bookingRepository.findForCancellation(id);
    if (!booking) {
      throw new AppError(404, "Booking not found");
    }
    if (booking.userId !== userId) {
      throw new AppError(403, "You cannot cancel another user's booking");
    }
    if (booking.status !== "CONFIRMED") {
      throw new AppError(400, "Only confirmed bookings can be cancelled");
    }
    if (booking.event.dateTime <= new Date()) {
      throw new AppError(400, "Bookings cannot be cancelled after the event starts");
    }

    const cancelled = await bookingRepository.cancelConfirmed(id, userId);
    if (!cancelled) {
      throw new AppError(400, "Only confirmed bookings can be cancelled");
    }
    return cancelled;
  },

  async addSeats(eventId: string, seats: number): Promise<Event> {
    if (!Number.isInteger(seats) || seats <= 0) {
      throw new AppError(400, "Seat count must be a positive whole number");
    }

    const event = await eventRepository.addSeats(eventId, seats);
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    return event;
  }
};
