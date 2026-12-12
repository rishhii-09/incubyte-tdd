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
import { validateBody, validateQuery } from "../middleware/validate-request";
import { eventSchema, eventSearchSchema } from "../validators/event.validators";

export const eventRouter = Router();

eventRouter.get(
  "/search",
  validateQuery(eventSearchSchema),
  asyncHandler(searchEvents)
);
eventRouter.get("/", asyncHandler(listUpcomingEvents));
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
