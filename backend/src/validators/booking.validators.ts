import { z } from "zod";

export const bookingTicketsSchema = z.object({
  tickets: z.number().int().min(1)
});

export const addSeatsSchema = z.object({
  seats: z.number().int().positive()
});

export const bookingIdSchema = z.object({
  id: z.string().min(1)
});

export type BookingTicketsInput = z.infer<typeof bookingTicketsSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
