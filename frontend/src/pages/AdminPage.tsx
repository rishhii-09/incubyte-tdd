import {
  CalendarDays,
  Check,
  CirclePlus,
  LoaderCircle,
  Pencil,
  Plus,
  Ticket,
  Trash2,
  X,
  type LucideIcon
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

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}

const CATEGORIES = ["Tech", "Music", "Design", "Food"] as const;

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
  const dateTime = new Date(draft.dateTime);
  if (!Number.isFinite(dateTime.getTime())) {
    throw new Error("Choose a valid event date and time.");
  }
  return {
    eventCode: draft.eventCode.trim(),
    name: draft.name.trim(),
    venue: draft.venue.trim(),
    category: draft.category.trim(),
    dateTime: dateTime.toISOString(),
    ticketPrice: Number(draft.ticketPrice),
    seatsAvailable: Number(draft.seatsAvailable)
  };
}

function MetricCard({ label, value, detail, icon: Icon }: MetricCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{detail}</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#E05A47]/10 text-[#B83B2A]">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
    </article>
  );
}

export function AdminPage() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [quickEventId, setQuickEventId] = useState("");
  const [quickSeats, setQuickSeats] = useState("50");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEvents = async (): Promise<boolean> => {
    try {
      const results = await eventsApi.list();
      setError("");
      setEvents(results);
      setQuickEventId((current) =>
        results.some((event) => event.id === current)
          ? current
          : results[0]?.id ?? ""
      );
      return true;
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Events could not be loaded."
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    eventsApi
      .list()
      .then((results) => {
        if (!active) return;
        setEvents(results);
        setQuickEventId(results[0]?.id ?? "");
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

  const stopEditing = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setFormError("");
    setShowForm(false);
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
    setFormError("");
    setError("");
    setSuccess("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleForm = () => {
    if (showForm) {
      stopEditing();
      return;
    }
    setEditingId(null);
    setDraft(emptyDraft);
    setFormError("");
    setShowForm(true);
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
        setSuccess("Your event is live.");
      }
      stopEditing();
      await loadEvents();
    } catch (requestError) {
      setFormError(
        requestError instanceof ApiError || requestError instanceof Error
          ? requestError.message
          : "The event could not be saved."
      );
    } finally {
      setSaving(false);
    }
  };

  const addSeats = async (eventId: string, seats: number) => {
    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Enter a positive whole number of seats to add.");
      return;
    }
    const target = events.find((event) => event.id === eventId);
    if (!target) {
      setError("Choose an event before adding seats.");
      return;
    }

    setBusyEventId(eventId);
    setError("");
    setSuccess("");
    try {
      await eventsApi.addSeats(eventId, seats);
      setSuccess(`${seats} seats added to ${target.name}.`);
      setQuickSeats("50");
      await loadEvents();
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
      setSuccess(`${event.name} was deleted.`);
      await loadEvents();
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

  const totalSeatsAvailable = events.reduce(
    (total, event) => total + event.seatsAvailable,
    0
  );
  const soldOutEvents = events.filter((event) => event.seatsAvailable === 0).length;
  const selectedQuickEvent = events.find((event) => event.id === quickEventId);

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B83B2A]">
            ORGANIZER STUDIO
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">
            Manage event inventory
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Review availability, allocate seats, and manage live event listings.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleForm}
          className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-[#E05A47] px-4 text-xs font-bold text-white transition hover:bg-[#C84B39] sm:self-auto"
        >
          {showForm ? <X aria-hidden="true" className="size-4" /> : <Plus aria-hidden="true" className="size-4" />}
          {showForm ? "Close Form" : "Add New Event"}
        </button>
      </header>

      {error && <Notice kind="error">{error}</Notice>}
      {success && <Notice kind="success">{success}</Notice>}

      <section aria-label="Inventory summary" className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Total Live Events"
          value={String(events.length)}
          detail="Active listings across cities"
          icon={CalendarDays}
        />
        <MetricCard
          label="Total Seat Capacity"
          value={String(totalSeatsAvailable)}
          detail="Available across all events"
          icon={Ticket}
        />
        <MetricCard
          label="Sold Out Events"
          value={String(soldOutEvents)}
          detail="Events with no seats remaining"
          icon={X}
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B83B2A]">
            QUICK INVENTORY ACTION
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-950">Quick Seat Allocation</h2>
        </div>
        <form
          className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px_auto] sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            void addSeats(quickEventId, Number(quickSeats));
          }}
        >
          <label className="text-xs font-semibold text-slate-700">
            Event
            <select
              required
              value={quickEventId}
              onChange={(event) => setQuickEventId(event.target.value)}
              disabled={loading || events.length === 0}
              className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            >
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name} ({event.eventCode}) — {event.seatsAvailable} seats left
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold text-slate-700">
            Add Seats
            <input
              required
              type="number"
              min="1"
              step="1"
              value={quickSeats}
              onChange={(event) => setQuickSeats(event.target.value)}
              className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-800 outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
            />
          </label>
          <button
            type="submit"
            disabled={loading || events.length === 0 || busyEventId !== null}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#E05A47] px-4 text-xs font-bold text-white transition hover:bg-[#C84B39] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busyEventId === quickEventId ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Plus aria-hidden="true" className="size-4" />
            )}
            Add Seats to Inventory
          </button>
        </form>
        {selectedQuickEvent && (
          <p className="mt-3 text-[11px] text-slate-500">
            Selected: {selectedQuickEvent.name} · {selectedQuickEvent.seatsAvailable} seats left
          </p>
        )}
      </section>

      {showForm && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
            <span className="grid size-9 place-items-center rounded-lg bg-[#E05A47]/10 text-[#B83B2A]">
              {editingId ? <Pencil aria-hidden="true" className="size-4" /> : <CirclePlus aria-hidden="true" className="size-4" />}
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-950">
                {editingId ? "Edit Event" : "Add New Event"}
              </h2>
              <p className="text-[11px] text-slate-500">
                {editingId ? "Update event details. Seat availability is preserved." : "Enter event details to publish a listing."}
              </p>
            </div>
          </div>
          <form
            className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3"
            onSubmit={(event) => void submitEvent(event)}
          >
            {formError && (
              <div className="sm:col-span-2 xl:col-span-3">
                <Notice kind="error">{formError}</Notice>
              </div>
            )}
            <label className="text-xs font-semibold text-slate-700">
              Event Name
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
              Event Code
              <input
                required
                maxLength={50}
                value={draft.eventCode}
                onChange={(event) => setField("eventCode", event.target.value)}
                placeholder="SP-2026-011"
                className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Venue &amp; City
              <input
                required
                maxLength={200}
                value={draft.venue}
                onChange={(event) => setField("venue", event.target.value)}
                placeholder="BIEC Convention Centre, Bengaluru"
                className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Category
              <select
                required
                value={draft.category}
                onChange={(event) => setField("category", event.target.value)}
                className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
              >
                <option value="">Choose a category</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Event Date &amp; Time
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
                Ticket Price (₹)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.ticketPrice}
                  onChange={(event) => setField("ticketPrice", event.target.value)}
                  placeholder="499"
                  className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Seats Available
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={draft.seatsAvailable}
                  disabled={Boolean(editingId)}
                  onChange={(event) => setField("seatsAvailable", event.target.value)}
                  placeholder="120"
                  className="mt-2 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15 disabled:bg-slate-100 disabled:text-slate-500"
                />
              </label>
            </div>
            <div className="flex items-end gap-2 sm:col-span-2 xl:col-span-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E05A47] px-4 text-xs font-bold text-white transition hover:bg-[#C84B39] disabled:opacity-60"
              >
                {saving ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : editingId ? <Check aria-hidden="true" className="size-4" /> : <Plus aria-hidden="true" className="size-4" />}
                {editingId ? "Save Changes" : "Publish Event"}
              </button>
              <button
                type="button"
                onClick={stopEditing}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <X aria-hidden="true" className="size-4" />
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B83B2A]">EVENT INVENTORY</p>
            <h2 className="mt-1 text-xl font-bold text-slate-950">Live events</h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
            {events.length} {events.length === 1 ? "event" : "events"}
          </span>
        </div>
        {loading ? (
          <div className="grid min-h-40 place-items-center">
            <LoaderCircle aria-label="Loading events" className="size-6 animate-spin text-[#E05A47]" />
          </div>
        ) : events.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500">
            No upcoming events yet. Add your first event to publish a listing.
          </div>
        ) : (
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full min-w-[1050px] border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  <th className="px-5 py-3 font-semibold">Event Name</th>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Venue &amp; Date</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Seats Left</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((event) => (
                  <tr key={event.id} className="align-middle hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="max-w-56 truncate text-sm font-semibold text-slate-900">{event.name}</p>
                    </td>
                    <td className="px-4 py-4 font-mono text-[10px] text-slate-500">{event.eventCode}</td>
                    <td className="px-4 py-4">
                      <p className="max-w-64 truncate text-xs text-slate-700">{event.venue}</p>
                      <p className="mt-1 text-[10px] text-slate-500">{dateLabel(event.dateTime)}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-700">
                        {event.category}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-800">
                      {formatINR(event.ticketPrice)}
                    </td>
                    <td className="px-4 py-4">
                      {event.seatsAvailable === 0 ? (
                        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700">
                          Sold Out
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-slate-800">
                          {event.seatsAvailable}
                        </span>
                      )}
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
                          disabled={busyEventId !== null}
                          onClick={() => void addSeats(event.id, 50)}
                          aria-label={`Add 50 seats to ${event.name}`}
                          className="rounded-md border border-slate-200 px-2 text-[10px] font-semibold text-slate-600 hover:border-[#E05A47] hover:text-[#B83B2A] disabled:opacity-50"
                        >
                          +50 Seats
                        </button>
                        <button
                          type="button"
                          disabled={busyEventId === event.id}
                          onClick={() => void deleteEvent(event)}
                          aria-label={`Delete ${event.name}`}
                          className="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                        >
                          {busyEventId === event.id ? (
                            <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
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
