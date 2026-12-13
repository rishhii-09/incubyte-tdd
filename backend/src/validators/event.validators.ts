import { z } from "zod";

export const eventSchema = z.object({
  eventCode: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(200),
  venue: z.string().trim().min(1).max(200),
  category: z.string().trim().min(1).max(100),
  dateTime: z.coerce.date(),
  ticketPrice: z.coerce.number().finite().min(0),
  seatsAvailable: z.coerce.number().int().min(0),
  totalSeats: z.coerce.number().int().min(0).optional()
}).refine(
  ({ seatsAvailable, totalSeats }) =>
    totalSeats === undefined || totalSeats >= seatsAvailable,
  { message: "totalSeats must be greater than or equal to seatsAvailable" }
);

export const eventSearchSchema = z.object({
  name: z.string().trim().min(1).optional(),
  venue: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  minPrice: z.coerce.number().finite().min(0).optional(),
  maxPrice: z.coerce.number().finite().min(0).optional()
}).refine(
  ({ startDate, endDate }) => !startDate || !endDate || startDate <= endDate,
  { message: "startDate must be on or before endDate" }
).refine(
  ({ minPrice, maxPrice }) =>
    minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice,
  { message: "minPrice must be less than or equal to maxPrice" }
);

export const eventIdSchema = z.object({
  id: z.string().min(1)
});

export type EventInput = z.infer<typeof eventSchema>;
export type EventSearchInput = z.infer<typeof eventSearchSchema>;
