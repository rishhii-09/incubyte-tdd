import { AppError } from "../errors/app-error";
import { bookingRepository } from "../repositories/booking.repository";
import { eventRepository } from "../repositories/event.repository";
import type { Booking, Event } from "@prisma/client";

const assertTicketCount = (tickets: number): void => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new AppError(400, "Ticket count must be a positive whole number");
  }
};

const assertSeatCount = (seats: number): void => {
  if (!Number.isInteger(seats) || seats <= 0) {
    throw new AppError(400, "Seat count must be a positive whole number");
  }
};

const getUpcomingEvent = async (eventId: string): Promise<Event> => {
  const event = await bookingRepository.findEvent(eventId);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.dateTime <= new Date()) {
    throw new AppError(400, "Bookings are not available after the event starts");
  }
  return event;
};

const calculateTotalPrice = (ticketPrice: number, tickets: number): number =>
  ticketPrice * tickets;

const assertBookingOwner = (bookingUserId: string, userId: string): void => {
  if (bookingUserId !== userId) {
    throw new AppError(403, "You cannot cancel another user's booking");
  }
};

const assertBookingConfirmed = (status: string): void => {
  if (status !== "CONFIRMED") {
    throw new AppError(400, "Only confirmed bookings can be cancelled");
  }
};

const assertEventNotStarted = (event: Event): void => {
  if (event.dateTime <= new Date()) {
    throw new AppError(400, "Bookings cannot be cancelled after the event starts");
  }
};

export const bookingService = {
  async bookEvent(eventId: string, userId: string, tickets: number): Promise<Booking> {
    assertTicketCount(tickets);
    const event = await getUpcomingEvent(eventId);
    const booking = await bookingRepository.createIfSeatsAvailable({
      eventId,
      userId,
      tickets,
      totalPrice: calculateTotalPrice(event.ticketPrice, tickets)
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

    assertBookingOwner(booking.userId, userId);
    assertBookingConfirmed(booking.status);
    assertEventNotStarted(booking.event);

    const cancelled = await bookingRepository.cancelConfirmed(id, userId);
    if (!cancelled) {
      throw new AppError(400, "Only confirmed bookings can be cancelled");
    }
    return cancelled;
  },

  async addSeats(eventId: string, seats: number): Promise<Event> {
    assertSeatCount(seats);
    const event = await eventRepository.addSeats(eventId, seats);
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    return event;
  }
};
