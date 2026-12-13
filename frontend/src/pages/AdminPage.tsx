import {
  CalendarDays,
  Check,
  LoaderCircle,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2
} from "lucide-react";
import { Fragment, useCallback, useEffect, useState, type FormEvent } from "react";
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
  totalSeats: string;
  seatsAvailable: string;
}

const CATEGORIES = ["Tech", "Music", "Design", "Food"] as const;
const CATEGORY_STYLES: Record<string, string> = {
  Tech: "bg-blue-100 text-blue-700",
  Music: "bg-purple-100 text-purple-700",
  Design: "bg-emerald-100 text-emerald-700",
  Food: "bg-amber-100 text-amber-800"
};

const emptyDraft: EventDraft = {
  eventCode: "",
  name: "",
  venue: "",
  category: CATEGORIES[0],
  dateTime: "",
  ticketPrice: "",
  totalSeats: "100",
  seatsAvailable: "100"
};

const inputClass =
  "mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

function dateTimeLabel(value: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function toEventInput(draft: EventDraft): EventInput {
  const dateTime = new Date(draft.dateTime);
  const ticketPrice = Number(draft.ticketPrice);
  const totalSeats = Number(draft.totalSeats);
  const seatsAvailable = Number(draft.seatsAvailable);

  if (!Number.isFinite(dateTime.getTime())) {
    throw new Error("Choose a valid event date and time.");
  }
  if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
    throw new Error("Enter a valid ticket price.");
  }
  if (
    !Number.isInteger(totalSeats) ||
    !Number.isInteger(seatsAvailable) ||
    totalSeats < seatsAvailable ||
    seatsAvailable < 0
  ) {
    throw new Error("Enter valid total capacity and available seat counts.");
  }

  return {
    eventCode: draft.eventCode.trim(),
    name: draft.name.trim(),
    venue: draft.venue.trim(),
    category: draft.category,
    dateTime: dateTime.toISOString(),
    ticketPrice,
    totalSeats,
    seatsAvailable
  };
}

export function AdminPage() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [allocationEventId, setAllocationEventId] = useState<string | null>(null);
  const [seatCount, setSeatCount] = useState("50");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEvents = useCallback(async (): Promise<void> => {
    try {
      setEvents(await eventsApi.list());
      setError("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Events could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshEvents = useCallback(async (): Promise<void> => {
    setLoading(true);
    await loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    let active = true;
    eventsApi
      .list()
      .then((results) => {
        if (active) {
          setEvents(results);
          setError("");
        }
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

  const resetForm = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setFormError("");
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
      totalSeats: String(event.totalSeats),
      seatsAvailable: String(event.seatsAvailable)
    });
    setFormError("");
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitEvent = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    setError("");
    setSuccess("");

    try {
      const input = toEventInput(draft);
      if (editingId) {
        await eventsApi.update(editingId, input);
        setSuccess("Event details updated.");
      } else {
        await eventsApi.create(input);
        setSuccess("Event created successfully.");
      }
      resetForm();
      await refreshEvents();
    } catch (requestError) {
      setFormError(
        requestError instanceof Error
          ? requestError.message
          : "The event could not be saved."
      );
    } finally {
      setSaving(false);
    }
  };

  const addSeats = async (event: EventRecord) => {
    const seats = Number(seatCount);
    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Enter a positive whole number of seats to add.");
      return;
    }

    setBusyEventId(event.id);
    setError("");
    setSuccess("");
    try {
      await eventsApi.addSeats(event.id, seats);
      setSuccess(`${seats} seats added to ${event.name}.`);
      setAllocationEventId(null);
      setSeatCount("50");
      await refreshEvents();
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
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) {
      return;
    }

    setBusyEventId(event.id);
    setError("");
    setSuccess("");
    try {
      await eventsApi.remove(event.id);
      setSuccess(`${event.name} was deleted.`);
      await refreshEvents();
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
    <div className="-mx-4 -my-7 min-h-screen bg-[#F3F4F8] px-4 py-6 text-slate-900 sm:-mx-7 sm:px-7 lg:-mx-10 lg:-my-10 lg:px-10 lg:py-8">
      <header className="mb-6 border-b border-slate-200 pb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C84B39]">
          Admin Dashboard
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          Organizer Studio
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Manage event inventory, add new events, update details, and allocate seats.
        </p>
      </header>

      {error && <div className="mb-4"><Notice kind="error">{error}</Notice></div>}
      {success && <div className="mb-4"><Notice kind="success">{success}</Notice></div>}

      <section
        aria-labelledby="event-form-heading"
        className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 id="event-form-heading" className="text-base font-semibold text-slate-900">
          {editingId ? "Edit Event" : "Add New Event"}
        </h2>
        <form className="mt-4" onSubmit={(event) => void submitEvent(event)}>
          {formError && <div className="mb-4"><Notice kind="error">{formError}</Notice></div>}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="text-xs font-semibold text-slate-700">
              Event Code
              <input
                required
                maxLength={50}
                value={draft.eventCode}
                onChange={(event) => setField("eventCode", event.target.value)}
                placeholder="e.g., SP-2026-006"
                className={inputClass}
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Event Name
              <input
                required
                maxLength={200}
                value={draft.name}
                onChange={(event) => setField("name", event.target.value)}
                placeholder="e.g., Delhi Tech & AI Conference 2026"
                className={inputClass}
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Venue
              <input
                required
                maxLength={200}
                value={draft.venue}
                onChange={(event) => setField("venue", event.target.value)}
                placeholder="e.g., Pragati Maidan, New Delhi"
                className={inputClass}
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Category
              <select
                required
                value={draft.category}
                onChange={(event) => setField("category", event.target.value)}
                className={inputClass}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="text-xs font-semibold text-slate-700">
              Date &amp; Time
              <span className="relative mt-1.5 block">
                <CalendarDays aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <input
                  required
                  type="datetime-local"
                  value={draft.dateTime}
                  onChange={(event) => setField("dateTime", event.target.value)}
                  className={`${inputClass} pl-10`}
                />
              </span>
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Ticket Price
              <span className="relative mt-1.5 block">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">₹</span>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.ticketPrice}
                  onChange={(event) => setField("ticketPrice", event.target.value)}
                  placeholder="1,999.00"
                  className={`${inputClass} pl-8`}
                />
              </span>
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Total Seats
              <input
                required
                type="number"
                min="0"
                step="1"
                value={draft.totalSeats}
                disabled={Boolean(editingId)}
                onChange={(event) => {
                  const capacity = event.target.value;
                  setDraft((current) => ({
                    ...current,
                    totalSeats: capacity,
                    seatsAvailable: editingId ? current.seatsAvailable : capacity
                  }));
                }}
                placeholder="500"
                className={inputClass}
              />
            </label>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[#E05A47] px-4 text-sm font-semibold text-white transition hover:bg-[#C84B39] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                ) : editingId ? (
                  <Check aria-hidden="true" className="size-4" />
                ) : (
                  <Plus aria-hidden="true" className="size-4" />
                )}
                {saving ? "Saving..." : editingId ? "Save Changes" : "Create Event"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-10 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
          {editingId && (
            <p className="mt-3 text-xs text-slate-500">
              Total capacity and currently available seats are preserved while editing.
            </p>
          )}
        </form>
      </section>

      <section
        aria-labelledby="inventory-heading"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h2 id="inventory-heading" className="text-base font-semibold text-slate-900">
            Active Inventory &amp; Seat Allocation
          </h2>
          <button
            type="button"
            onClick={() => void refreshEvents()}
            disabled={loading}
            aria-label="Refresh events"
            className="grid size-9 shrink-0 place-items-center rounded-md border border-slate-300 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw aria-hidden="true" className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {loading ? (
          <div className="grid min-h-44 place-items-center">
            <LoaderCircle aria-label="Loading event records" className="size-6 animate-spin text-[#E05A47]" />
          </div>
        ) : events.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">
            No upcoming events yet. Create an event above to publish a listing.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Event Code &amp; Category</th>
                  <th className="px-4 py-3">Event Details</th>
                  <th className="px-4 py-3">Price (INR)</th>
                  <th className="px-4 py-3">Seats Available</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {events.map((event) => (
                  <Fragment key={event.id}>
                    <tr className="text-sm text-slate-700 transition hover:bg-slate-50/80">
                      <td className="px-4 py-4">
                        <p className="font-medium text-slate-900">{event.eventCode}</p>
                        <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${CATEGORY_STYLES[event.category] ?? "bg-slate-100 text-slate-700"}`}>
                          {event.category}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-slate-900">{event.name}</p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                          {event.venue}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <CalendarDays aria-hidden="true" className="size-3.5 shrink-0" />
                          {dateTimeLabel(event.dateTime)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-800">
                        {formatINR(event.ticketPrice)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <span className={event.seatsAvailable === 0 ? "font-semibold text-rose-600" : "font-medium text-slate-800"}>
                          {event.seatsAvailable.toLocaleString("en-IN")} / {event.totalSeats.toLocaleString("en-IN")} seats
                        </span>
                        {event.seatsAvailable === 0 && (
                          <span className="ml-2 rounded-full bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-700">
                            Sold Out
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAllocationEventId((current) => current === event.id ? null : event.id);
                              setSeatCount("50");
                            }}
                            disabled={busyEventId !== null}
                            aria-expanded={allocationEventId === event.id}
                            aria-label={`Add seats to ${event.name}`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E05A47]/50 px-3 text-xs font-medium text-[#B83B2A] transition hover:bg-[#E05A47]/5 disabled:opacity-50"
                          >
                            <Plus aria-hidden="true" className="size-3.5" />
                            Add Seats
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditing(event)}
                            aria-label={`Edit ${event.name}`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-slate-300 px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                          >
                            <Pencil aria-hidden="true" className="size-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyEventId === event.id}
                            onClick={() => void deleteEvent(event)}
                            aria-label={`Delete ${event.name}`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-rose-200 px-3 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                          >
                            {busyEventId === event.id ? (
                              <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
                            ) : (
                              <Trash2 aria-hidden="true" className="size-3.5" />
                            )}
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                    {allocationEventId === event.id && (
                      <tr className="bg-slate-50">
                        <td colSpan={5} className="px-4 py-3">
                          <form
                            className="ml-auto flex max-w-lg flex-wrap items-end justify-end gap-3"
                            onSubmit={(formEvent) => {
                              formEvent.preventDefault();
                              void addSeats(event);
                            }}
                          >
                            <label className="mr-auto text-xs font-semibold text-slate-700">
                              Add Seats to {event.name}
                              <input
                                required
                                type="number"
                                min="1"
                                step="1"
                                value={seatCount}
                                onChange={(inputEvent) => setSeatCount(inputEvent.target.value)}
                                className="mt-1.5 h-9 w-40 rounded-md border border-slate-300 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
                              />
                            </label>
                            <button
                              type="submit"
                              disabled={busyEventId !== null}
                              className="inline-flex h-9 items-center gap-2 rounded-md bg-[#E05A47] px-4 text-xs font-semibold text-white transition hover:bg-[#C84B39] disabled:opacity-60"
                            >
                              {busyEventId === event.id ? (
                                <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
                              ) : (
                                <Check aria-hidden="true" className="size-3.5" />
                              )}
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setAllocationEventId(null)}
                              className="h-9 rounded-md border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-white"
                            >
                              Cancel
                            </button>
                          </form>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
