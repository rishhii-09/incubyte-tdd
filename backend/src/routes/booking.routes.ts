import { Router } from "express";
import {
  cancelBooking,
  listMyBookings
} from "../controllers/booking.controller";
import { asyncHandler } from "../middleware/async-handler";
import { authenticate } from "../middleware/auth.middleware";
import { bookingIdSchema } from "../validators/booking.validators";

export const bookingRouter = Router();

bookingRouter.get("/me", authenticate, asyncHandler(listMyBookings));
bookingRouter.post(
  "/:id/cancel",
  authenticate,
  (request, _response, next) => {
    const result = bookingIdSchema.safeParse(request.params);
    if (!result.success) {
      next(result.error);
      return;
    }
    next();
  },
  asyncHandler(cancelBooking)
);
