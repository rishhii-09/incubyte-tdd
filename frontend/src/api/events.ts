import { apiRequest } from "./apiClient";
import type { EventInput, EventRecord } from "./types";

export const eventsApi = {
  list(): Promise<EventRecord[]> {
    return apiRequest<EventRecord[]>("/events");
  },

  create(input: EventInput): Promise<EventRecord> {
    return apiRequest<EventRecord>("/events", {
      method: "POST",
      body: JSON.stringify(input)
    });
  },

  update(id: string, input: EventInput): Promise<EventRecord> {
    return apiRequest<EventRecord>(`/events/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(input)
    });
  },

  addSeats(id: string, seats: number): Promise<EventRecord> {
    return apiRequest<EventRecord>(
      `/events/${encodeURIComponent(id)}/add-seats`,
      { method: "POST", body: JSON.stringify({ seats }) }
    );
  },

  remove(id: string): Promise<void> {
    return apiRequest<void>(`/events/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  },

  book(id: string, tickets: number): Promise<{
    id: string;
    totalPrice: number;
    tickets: number;
  }> {
    return apiRequest<{
      id: string;
      totalPrice: number;
      tickets: number;
    }>(`/events/${encodeURIComponent(id)}/book`, {
      method: "POST",
      body: JSON.stringify({ tickets })
    });
  }
};
