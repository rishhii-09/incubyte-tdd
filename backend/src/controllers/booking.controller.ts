import type { RequestHandler } from "express";
import { getAuthenticatedUser } from "../middleware/auth.middleware";
import { bookingService } from "../services/booking.service";
import { eventIdSchema } from "../validators/event.validators";
import {
  addSeatsSchema,
  bookingIdSchema,
  bookingTicketsSchema
} from "../validators/booking.validators";

export const bookEvent: RequestHandler = async (request, response) => {
  const { id: eventId } = eventIdSchema.parse(request.params);
  const { tickets } = bookingTicketsSchema.parse(request.body);
  const user = getAuthenticatedUser(request);
  const booking = await bookingService.bookEvent(eventId, user.id, tickets);
  response.status(201).json(booking);
};

export const listMyBookings: RequestHandler = async (request, response) => {
  const user = getAuthenticatedUser(request);
  const bookings = await bookingService.listForUser(user.id);
  response.status(200).json(bookings);
};

export const cancelBooking: RequestHandler = async (request, response) => {
  const { id } = bookingIdSchema.parse(request.params);
  const user = getAuthenticatedUser(request);
  const booking = await bookingService.cancelBooking(id, user.id);
  response.status(200).json(booking);
};

export const addEventSeats: RequestHandler = async (request, response) => {
  const { id: eventId } = eventIdSchema.parse(request.params);
  const { seats } = addSeatsSchema.parse(request.body);
  const user = getAuthenticatedUser(request);
  const event = await bookingService.addSeats(eventId, seats);
  response.status(200).json(event);
};
