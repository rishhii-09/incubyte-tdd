import { Router } from "express";
import {
  cancelBooking,
  listMyBookings
} from "../controllers/booking.controller";
import { asyncHandler } from "../middleware/async-handler";
import { authenticate } from "../middleware/auth.middleware";

export const bookingRouter = Router();

bookingRouter.get("/me", authenticate, asyncHandler(listMyBookings));
bookingRouter.post(
  "/:id/cancel",
  authenticate,
  asyncHandler(cancelBooking)
);
