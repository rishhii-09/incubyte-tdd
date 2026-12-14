import { Router } from "express";
import {
  cancelBooking,
  createBooking,
  listMyBookings
} from "../controllers/booking.controller";
import { asyncHandler } from "../middleware/async-handler";
import { authenticate } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate-request";
import { createBookingSchema } from "../validators/booking.validators";

export const bookingRouter = Router();

bookingRouter.get("/me", authenticate, asyncHandler(listMyBookings));
bookingRouter.post(
  "/",
  authenticate,
  validateBody(createBookingSchema),
  asyncHandler(createBooking)
);
bookingRouter.post(
  "/:id/cancel",
  authenticate,
  asyncHandler(cancelBooking)
);
