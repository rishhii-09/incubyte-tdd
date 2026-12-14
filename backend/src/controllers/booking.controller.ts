import type { RequestHandler } from "express";
import { getAuthenticatedUser } from "../middleware/auth.middleware";
import { bookingService } from "../services/booking.service";
import { eventIdSchema } from "../validators/event.validators";
import { bookingIdSchema } from "../validators/booking.validators";
import type {
  AddSeatsInput,
  BookingTicketsInput,
  CreateBookingInput
} from "../validators/booking.validators";

export const createBooking: RequestHandler = async (request, response) => {
  const { eventId, tickets } = request.body as CreateBookingInput;
  const booking = await bookingService.bookEvent(
    eventId,
    getAuthenticatedUser(request).id,
    tickets
  );
  response.status(201).json(booking);
};

export const bookEvent: RequestHandler = async (request, response) => {
  const { id: eventId } = eventIdSchema.parse(request.params);
  const { tickets } = request.body as BookingTicketsInput;
  const booking = await bookingService.bookEvent(
    eventId,
    getAuthenticatedUser(request).id,
    tickets
  );
  response.status(201).json(booking);
};

export const listMyBookings: RequestHandler = async (request, response) => {
  response.status(200).json(
    await bookingService.listForUser(getAuthenticatedUser(request).id)
  );
};

export const cancelBooking: RequestHandler = async (request, response) => {
  const { id } = bookingIdSchema.parse(request.params);
  const booking = await bookingService.cancelBooking(
    id,
    getAuthenticatedUser(request).id
  );
  response.status(200).json(booking);
};

export const addEventSeats: RequestHandler = async (request, response) => {
  const { id: eventId } = eventIdSchema.parse(request.params);
  const { seats } = request.body as AddSeatsInput;
  response.status(200).json(await bookingService.addSeats(eventId, seats));
};
