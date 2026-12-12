import { apiRequest } from "./apiClient";
import type { BookingRecord } from "./types";

export const bookingsApi = {
  listMine(): Promise<BookingRecord[]> {
    return apiRequest<BookingRecord[]>("/bookings/me");
  },

  cancel(id: string): Promise<BookingRecord> {
    return apiRequest<BookingRecord>(
      `/bookings/${encodeURIComponent(id)}/cancel`,
      { method: "POST" }
    );
  }
};
