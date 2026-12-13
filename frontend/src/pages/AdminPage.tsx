import {
  CalendarDays,
  Check,
  CirclePlus,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  X
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError } from "../api/apiClient";
import { eventsApi } from "../api/events";
import type { EventInput, EventRecord } from "../api/types";
import { Notice } from "../components/Notice";
import { formatINR } from "../utils/currency";

interface EventDraft {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
}

const emptyDraft: EventDraft = {
  eventCode: "",
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: "",
  seatsAvailable: ""
};

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));

function toEventInput(draft: EventDraft): EventInput {
  return {
    eventCode: draft.eventCode.trim(),
    name: draft.name.trim(),
    venue: draft.venue.trim(),
    category: draft.category.trim(),
    dateTime: new Date(draft.dateTime).toISOString(),
    ticketPrice: Number(draft.ticketPrice),
    seatsAvailable: Number(draft.seatsAvailable)
  };
}

export function AdminPage() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seatDrafts, setSeatDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEvents = async () => {
    try {
      const results = await eventsApi.list();
      setError("");
      setEvents(results);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Events could not be loaded.");
    }
  };

  useEffect(() => {
    let active = true;
    eventsApi
      .list()
      .then((results) => {
        if (!active) return;
        setEvents(results);
        setError("");
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Events could not be loaded."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const setField = (field: keyof EventDraft, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const startEditing = (event: EventRecord) => {
    setEditingId(event.id);
    setDraft({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toLocalDateTime(event.dateTime),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable)
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const stopEditing = () => {
    setEditingId(null);
    setDraft(emptyDraft);
  };

  const submitEvent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const input = toEventInput(draft);
      if (editingId) {
        await eventsApi.update(editingId, input);
        setSuccess("Event details updated.");
      } else {
        await eventsApi.create(input);
        setSuccess("Your event is live.");
      }
      stopEditing();
      await loadEvents();
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "The event could not be saved."
      );
    } finally {
      setSaving(false);
    }
  };

  const addSeats = async (event: EventRecord) => {
    const seats = Number(seatDrafts[event.id]);
    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Enter a positive whole number of seats to add.");
      return;
    }

    setBusyEventId(event.id);
    setError("");
    setSuccess("");
    try {
      const updated = await eventsApi.addSeats(event.id, seats);
      setEvents((current) => current.map((item) => item.id === updated.id ? updated : item));
      setSeatDrafts((current) => ({ ...current, [event.id]: "" }));
      setSuccess(`${seats} seats added to ${event.name}.`);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "Seats could not be added."
      );
    } finally {
      setBusyEventId(null);
    }
  };

  const deleteEvent = async (event: EventRecord) => {
    if (!window.confirm(`Delete “${event.name}”? This cannot be undone.`)) {
      return;
    }
    setBusyEventId(event.id);
    setError("");
    setSuccess("");
    try {
      await eventsApi.remove(event.id);
      setEvents((current) => current.filter((item) => item.id !== event.id));
      setSuccess(`${event.name} was deleted.`);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "The event could not be deleted."
      );
    } finally {
      setBusyEventId(null);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B83B2A]">
            ORGANIZER STUDIO
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight text-slate-950">
            Manage event inventory
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Create events, update availability, and maintain ticket listings.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-full border border-[#E05A47]/30 bg-[#E05A47]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#B83B2A] sm:self-auto">
          <span className="size-1.5 rounded-full bg-[#E05A47]" />
          Organizer access
        </span>
      </header>

      {error && <Notice kind="error">{error}</Notice>}
      {success && <Notice kind="success">{success}</Notice>}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <span className="grid size-9 place-items-center rounded-lg bg-[#E05A47]/10 text-[#B83B2A]">
            {editingId ? <Pencil aria-hidden="true" className="size-4" /> : <CirclePlus aria-hidden="true" className="size-4" />}
          </span>
          <div>
            <h2 className="font-display text-xl text-slate-950">
              {editingId ? "Edit event" : "Create an event"}
            </h2>
            <p className="text-[11px] text-slate-500">
              {editingId ? "Update event details and availability." : "Enter event details to publish a listing."}
            </p>
          </div>
        </div>
        <form className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3" onSubmit={(event) => void submitEvent(event)}>
          <label className="text-xs font-semibold text-slate-700">
            Event code
            <input
              required
              maxLength={50}
              value={draft.eventCode}
              onChange={(event) => setField("eventCode", event.target.value)}
              placeholder="NIGHT-001"
              className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            Event name
            <input
              required
              maxLength={200}
              value={draft.name}
              onChange={(event) => setField("name", event.target.value)}
              placeholder="Event name"
              className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            Venue
            <input
              required
              maxLength={200}
              value={draft.venue}
              onChange={(event) => setField("venue", event.target.value)}
              placeholder="Venue and city"
              className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            Category
            <input
              required
              maxLength={100}
              value={draft.category}
              onChange={(event) => setField("category", event.target.value)}
              placeholder="Music, Tech, Design…"
              className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            Date and time
            <span className="relative mt-2 block">
              <CalendarDays aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                required
                type="datetime-local"
                value={draft.dateTime}
                onChange={(event) => setField("dateTime", event.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-2 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
              />
            </span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-slate-700">
              Ticket price
              <span className="relative mt-2 block">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">₹</span>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.ticketPrice}
                  onChange={(event) => setField("ticketPrice", event.target.value)}
                  placeholder="25"
                  className="h-10 w-full rounded-lg border border-slate-200 pl-7 pr-2 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
                />
              </span>
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Starting seats
              <input
                required
                type="number"
                min="0"
                step="1"
                value={draft.seatsAvailable}
                onChange={(event) => setField("seatsAvailable", event.target.value)}
                placeholder="120"
                className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
              />
            </label>
          </div>
          <div className="flex items-end gap-2 sm:col-span-2 xl:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E05A47] px-4 text-xs font-bold text-white transition hover:bg-[#C84B39] disabled:opacity-60"
            >
              {saving ? <LoaderCircle className="size-4 animate-spin" /> : editingId ? <Check className="size-4" /> : <Plus className="size-4" />}
              {editingId ? "Save changes" : "Publish event"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={stopEditing}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <X className="size-4" />
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B83B2A]">EVENT INVENTORY</p>
            <h2 className="mt-1 font-display text-xl text-slate-950">Live events</h2>
          </div>
          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-bold text-zinc-500">
            {events.length} {events.length === 1 ? "event" : "events"}
          </span>
        </div>
        {loading ? (
          <div className="grid min-h-40 place-items-center">
            <LoaderCircle className="size-6 animate-spin text-[#E05A47]" />
          </div>
        ) : events.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-zinc-500">
            No upcoming events yet. Create your first one above.
          </div>
        ) : (
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  <th className="px-5 py-3 font-semibold">Event</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Seats</th>
                  <th className="px-5 py-3 text-right font-semibold">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr key={event.id} className="align-middle hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="max-w-64">
                        <p className="truncate text-sm font-semibold text-slate-800">{event.name}</p>
                        <p className="mt-1 truncate text-[10px] text-slate-500">
                          {event.eventCode} · {event.venue}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">{dateLabel(event.dateTime)}</td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-800">
                      {formatINR(event.ticketPrice)}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="min-w-7 text-xs font-semibold text-zinc-700">
                          {event.seatsAvailable}
                        </span>
                        <input
                          type="number"
                          min="1"
                          step="1"
                          aria-label={`Seats to add to ${event.name}`}
                          value={seatDrafts[event.id] ?? ""}
                          onChange={(change) =>
                            setSeatDrafts((current) => ({ ...current, [event.id]: change.target.value }))
                          }
                          placeholder="+ seats"
                          className="h-8 w-20 rounded-md border border-slate-200 px-2 text-[10px] outline-none focus:border-[#E05A47]"
                        />
                        <button
                          type="button"
                          disabled={busyEventId === event.id}
                          onClick={() => void addSeats(event)}
                          aria-label={`Add seats to ${event.name}`}
                          className="grid size-8 place-items-center rounded-md border border-slate-200 text-slate-600 hover:border-[#E05A47] hover:text-[#B83B2A] disabled:opacity-50"
                        >
                          {busyEventId === event.id ? (
                            <LoaderCircle className="size-3.5 animate-spin" />
                          ) : (
                            <Plus className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => startEditing(event)}
                          aria-label={`Edit ${event.name}`}
                          className="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-950"
                        >
                          <Pencil aria-hidden="true" className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busyEventId === event.id}
                          onClick={() => void deleteEvent(event)}
                          aria-label={`Delete ${event.name}`}
                          className="grid size-8 place-items-center rounded-md text-zinc-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                        >
                          {busyEventId === event.id ? (
                            <LoaderCircle className="size-3.5 animate-spin" />
                          ) : (
                            <Trash2 aria-hidden="true" className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
