import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  listUpcomingEvents,
  searchEvents,
  updateEvent
} from "../controllers/event.controller";
import { asyncHandler } from "../middleware/async-handler";
import { authenticate, requireAdmin } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate-request";
import {
  addEventSeats,
  bookEvent
} from "../controllers/booking.controller";
import { addSeatsSchema, bookingTicketsSchema } from "../validators/booking.validators";
import { eventSchema } from "../validators/event.validators";

export const eventRouter = Router();

eventRouter.get("/search", asyncHandler(searchEvents));
eventRouter.get("/", asyncHandler(listUpcomingEvents));
eventRouter.post(
  "/:id/book",
  authenticate,
  validateBody(bookingTicketsSchema),
  asyncHandler(bookEvent)
);
eventRouter.post(
  "/:id/add-seats",
  authenticate,
  requireAdmin,
  validateBody(addSeatsSchema),
  asyncHandler(addEventSeats)
);
eventRouter.post(
  "/",
  authenticate,
  requireAdmin,
  validateBody(eventSchema),
  asyncHandler(createEvent)
);
eventRouter.put(
  "/:id",
  authenticate,
  requireAdmin,
  validateBody(eventSchema),
  asyncHandler(updateEvent)
);
eventRouter.delete(
  "/:id",
  authenticate,
  requireAdmin,
  asyncHandler(deleteEvent)
);
