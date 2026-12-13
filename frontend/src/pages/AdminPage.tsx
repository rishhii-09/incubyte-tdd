import {
  CalendarDays,
  Check,
  CircleDollarSign,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  X,
  type LucideIcon
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError } from "../api/apiClient";
import { eventsApi } from "../api/events";
import type { EventInput, EventRecord } from "../api/types";
import { Notice } from "../components/Notice";
import { formatINR } from "../utils/currency";
import { EVENT_CITIES } from "../utils/event-cities";

interface EventDraft {
  eventCode: string;
  name: string;
  venue: string;
  city: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  totalSeats: string;
  seatsAvailable: string;
}

interface MetricCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}

const CATEGORIES = ["Tech", "Music", "Design", "Food"] as const;
const DEFAULT_CITY = EVENT_CITIES[0];

const emptyDraft: EventDraft = {
  eventCode: "",
  name: "",
  venue: "",
  city: DEFAULT_CITY,
  category: CATEGORIES[0],
  dateTime: "",
  ticketPrice: "",
  totalSeats: "100",
  seatsAvailable: "100"
};

const inputClass =
  "mt-1.5 h-9 w-full rounded-md border border-slate-600 bg-[#253446] px-3 text-xs font-normal text-slate-100 outline-none placeholder:text-slate-400 focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/20 disabled:cursor-not-allowed disabled:opacity-60";

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(value));

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function splitVenue(venue: string): { venue: string; city: string } {
  const parts = venue.split(",");
  if (parts.length < 2) {
    return { venue, city: DEFAULT_CITY };
  }
  const city = parts.pop()?.trim() ?? DEFAULT_CITY;
  return { venue: parts.join(",").trim(), city };
}

function toEventInput(draft: EventDraft): EventInput {
  const dateTime = new Date(draft.dateTime);
  const totalSeats = Number(draft.totalSeats);
  const seatsAvailable = Number(draft.seatsAvailable);
  if (!Number.isFinite(dateTime.getTime())) {
    throw new Error("Choose a valid event date and time.");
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
    venue: `${draft.venue.trim()}, ${draft.city}`,
    category: draft.category,
    dateTime: dateTime.toISOString(),
    ticketPrice: Number(draft.ticketPrice),
    totalSeats,
    seatsAvailable
  };
}

function MetricCard({ label, value, detail, icon: Icon }: MetricCardProps) {
  return (
    <article className="rounded-lg border border-slate-700 bg-[#1A2636] p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-medium text-slate-400">{label}</p>
          <p className="mt-1.5 text-xl font-bold tracking-tight text-slate-50">{value}</p>
          <p className="mt-1 text-[10px] text-slate-400">{detail}</p>
        </div>
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#E05A47]/15 text-[#F08A79]">
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </div>
    </article>
  );
}

export function AdminPage() {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(true);
  const [quickEventId, setQuickEventId] = useState("");
  const [quickSeats, setQuickSeats] = useState("50");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEvents = async (): Promise<void> => {
    try {
      const results = await eventsApi.list();
      setEvents(results);
      setQuickEventId((current) =>
        results.some((event) => event.id === current)
          ? current
          : results[0]?.id ?? ""
      );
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

  const closeForm = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setFormError("");
    setShowForm(false);
  };

  const openNewEventForm = () => {
    setEditingId(null);
    setDraft(emptyDraft);
    setFormError("");
    setShowForm(true);
  };

  const startEditing = (event: EventRecord) => {
    const location = splitVenue(event.venue);
    setEditingId(event.id);
    setDraft({
      eventCode: event.eventCode,
      name: event.name,
      venue: location.venue,
      city: location.city,
      category: event.category,
      dateTime: toLocalDateTime(event.dateTime),
      ticketPrice: String(event.ticketPrice),
      totalSeats: String(event.totalSeats),
      seatsAvailable: String(event.seatsAvailable)
    });
    setFormError("");
    setError("");
    setSuccess("");
    setShowForm(true);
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
        setSuccess("Event published successfully.");
      }
      closeForm();
      await loadEvents();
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
      setQuickSeats("50");
      setSuccess(`${seats} seats added to ${target.name}.`);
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

  const totalEvents = events.length;
  const totalCapacity = events.reduce((sum, event) => sum + event.totalSeats, 0);
  const allocatedSeats = events.reduce(
    (sum, event) => sum + Math.max(0, event.totalSeats - event.seatsAvailable),
    0
  );
  const allocatedPercent =
    totalCapacity > 0 ? Math.round((allocatedSeats / totalCapacity) * 100) : 0;
  const totalRevenue = events.reduce(
    (sum, event) =>
      sum + Math.max(0, event.totalSeats - event.seatsAvailable) * event.ticketPrice,
    0
  );
  const cityCount = new Set(
    events.map((event) => event.venue.split(",").at(-1)?.trim()).filter(Boolean)
  ).size;
  const selectedQuickEvent = events.find((event) => event.id === quickEventId);
  const cityOptions = Array.from(
    new Set([...EVENT_CITIES, ...(draft.city ? [draft.city] : [])])
  );

  return (
    <div className="-mx-4 -my-7 min-h-screen bg-[#111927] px-4 py-6 text-slate-100 sm:-mx-7 sm:px-7 lg:-mx-10 lg:-my-10 lg:px-7 lg:py-7">
      <header className="mb-5 flex flex-col justify-between gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            ORGANIZER STUDIO <span className="px-1 text-[#E05A47]">/</span> EVENT MANAGEMENT
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-50">
            Event Management &amp; Seating Controls
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Add new events, update existing inventory, and allocate seats across venues.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openNewEventForm}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-[#E05A47] px-3 text-[11px] font-bold text-white transition hover:bg-[#C84B39]"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            Add New Event
          </button>
          <button
            type="button"
            onClick={() => void loadEvents()}
            disabled={loading}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-700 bg-[#1A2636] px-3 text-[11px] font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw aria-hidden="true" className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Records
          </button>
        </div>
      </header>

      {error && <div className="mb-4"><Notice kind="error">{error}</Notice></div>}
      {success && <div className="mb-4"><Notice kind="success">{success}</Notice></div>}

      <div className="grid items-start gap-4 xl:grid-cols-4">
        <div className="min-w-0 space-y-4 xl:col-span-3">
          <section aria-label="Organizer summary" className="grid gap-3 sm:grid-cols-3">
            <MetricCard
              label="Total Managed Events"
              value={`${totalEvents} Live Events`}
              detail={`Across ${cityCount} cities`}
              icon={CalendarDays}
            />
            <MetricCard
              label="Total Ticket Capacity"
              value={`${totalCapacity.toLocaleString("en-IN")} Seats`}
              detail={`${allocatedPercent}% allocated`}
              icon={Users}
            />
            <MetricCard
              label="Total Revenue Generated"
              value={formatINR(totalRevenue)}
              detail="Based on allocated tickets · INR"
              icon={CircleDollarSign}
            />
          </section>

          <section aria-label="Add or update seats">
            <h2 className="mb-2 text-sm font-bold text-slate-100">Add / Update Seats</h2>
            <div className="rounded-lg border border-slate-700 bg-[#1A2636] p-4 shadow-sm">
              <h3 className="text-xs font-bold text-slate-100">Quick Seat Allocation (Add Seats)</h3>
              <form
                className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(150px,1fr)]"
                onSubmit={(event) => {
                  event.preventDefault();
                  void addSeats(quickEventId, Number(quickSeats));
                }}
              >
                <label className="text-[10px] font-medium text-slate-400">
                  Select Event
                  <select
                    required
                    value={quickEventId}
                    onChange={(event) => setQuickEventId(event.target.value)}
                    disabled={loading || events.length === 0}
                    className={inputClass}
                  >
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.name} ({event.eventCode})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-[10px] font-medium text-slate-400">
                  Add Seats count
                  <input
                    required
                    type="number"
                    min="1"
                    step="1"
                    value={quickSeats}
                    onChange={(event) => setQuickSeats(event.target.value)}
                    className={inputClass}
                  />
                </label>
                {selectedQuickEvent && (
                  <p className="text-[10px] text-slate-400 sm:col-span-2">
                    Current Available Seats{" "}
                    <span className="font-semibold text-slate-200">
                      {selectedQuickEvent.seatsAvailable.toLocaleString("en-IN")} / {selectedQuickEvent.totalSeats.toLocaleString("en-IN")}
                    </span>
                  </p>
                )}
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={loading || events.length === 0 || busyEventId !== null}
                    className="inline-flex h-9 items-center gap-2 rounded-md bg-[#E05A47] px-3 text-[11px] font-bold text-white transition hover:bg-[#C84B39] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyEventId === quickEventId ? (
                      <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
                    ) : (
                      <Plus aria-hidden="true" className="size-3.5" />
                    )}
                    Add {quickSeats || "0"} Seats to Inventory
                  </button>
                  <p className="mt-2 text-[9px] text-slate-400">
                    Seats will immediately return to available inventory.
                  </p>
                </div>
              </form>
            </div>
          </section>

          <section className="overflow-hidden rounded-lg border border-slate-700 bg-[#1A2636] shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
              <h2 className="text-sm font-bold text-slate-100">Event Inventory Table / Management</h2>
              <span className="rounded-full bg-slate-700/70 px-2.5 py-1 text-[9px] font-semibold text-slate-300">
                {events.length} records
              </span>
            </div>
            {loading ? (
              <div className="grid min-h-40 place-items-center">
                <LoaderCircle aria-label="Loading event records" className="size-6 animate-spin text-[#F08A79]" />
              </div>
            ) : events.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-slate-400">
                No upcoming events yet. Add a new event to publish a listing.
              </div>
            ) : (
              <div className="scrollbar-thin overflow-x-auto">
                <table className="w-full min-w-[1050px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#253446] text-[9px] font-semibold text-slate-300">
                      <th className="px-3 py-3">Event Details</th>
                      <th className="px-3 py-3">Code</th>
                      <th className="px-3 py-3">Venue &amp; Date</th>
                      <th className="px-3 py-3">Category</th>
                      <th className="px-3 py-3">Price</th>
                      <th className="px-3 py-3">Seats (Available / Total)</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/80">
                    {events.map((event) => (
                      <tr key={event.id} className="text-[10px] text-slate-300 transition hover:bg-slate-800/50">
                        <td className="px-3 py-3">
                          <p className="max-w-48 truncate font-semibold text-slate-100">{event.name}</p>
                        </td>
                        <td className="px-3 py-3 font-mono text-slate-400">{event.eventCode}</td>
                        <td className="px-3 py-3">
                          <p className="max-w-48 truncate">{event.venue}</p>
                          <p className="mt-1 text-[9px] text-slate-500">{dateLabel(event.dateTime)}</p>
                        </td>
                        <td className="px-3 py-3">
                          <span className="rounded-full border border-slate-600 bg-slate-700/60 px-2 py-1 text-[9px] font-semibold text-slate-200">
                            {event.category}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-200">
                          {formatINR(event.ticketPrice)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          {event.seatsAvailable.toLocaleString("en-IN")} / {event.totalSeats.toLocaleString("en-IN")}
                        </td>
                        <td className="px-3 py-3">
                          {event.seatsAvailable === 0 ? (
                            <span className="inline-flex items-center gap-1.5 text-rose-300">
                              <span className="size-1.5 rounded-full bg-rose-400" />
                              Sold Out
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-emerald-300">
                              <span className="size-1.5 rounded-full bg-emerald-400" />
                              Active
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => startEditing(event)}
                              aria-label={`Edit ${event.name}`}
                              className="inline-flex h-7 items-center gap-1 rounded border border-slate-600 px-2 text-[9px] font-semibold text-slate-200 hover:border-[#E05A47] hover:bg-slate-700"
                            >
                              <Pencil aria-hidden="true" className="size-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={busyEventId !== null}
                              onClick={() => void addSeats(event.id, 50)}
                              aria-label={`Add 50 seats to ${event.name}`}
                              className="inline-flex h-7 items-center gap-1 rounded border border-slate-600 px-2 text-[9px] font-semibold text-slate-200 hover:border-[#E05A47] hover:bg-slate-700 disabled:opacity-50"
                            >
                              <Plus aria-hidden="true" className="size-3" />
                              Add Seats
                            </button>
                            <button
                              type="button"
                              disabled={busyEventId === event.id}
                              onClick={() => void deleteEvent(event)}
                              aria-label={`Delete ${event.name}`}
                              className="inline-flex h-7 items-center gap-1 rounded border border-slate-600 px-2 text-[9px] font-semibold text-rose-300 hover:border-rose-500 hover:bg-rose-950/30 disabled:opacity-50"
                            >
                              {busyEventId === event.id ? (
                                <LoaderCircle aria-hidden="true" className="size-3 animate-spin" />
                              ) : (
                                <Trash2 aria-hidden="true" className="size-3" />
                              )}
                              Delete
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

        {showForm && (
          <aside className="order-first overflow-hidden rounded-lg border border-slate-700 bg-[#1A2636] shadow-sm xl:order-last xl:col-span-1 xl:sticky xl:top-6">
            <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
              <div>
                <h2 className="text-xs font-bold text-slate-100">
                  {editingId ? "Edit Event" : "Add New Event"}
                </h2>
                <p className="mt-1 text-[9px] text-slate-400">
                  {editingId ? "Update live event details" : "Create Live Event"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close event form"
                className="grid size-7 place-items-center rounded-md text-slate-400 hover:bg-slate-700 hover:text-white"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <form className="space-y-3 p-3" onSubmit={(event) => void submitEvent(event)}>
              {formError && <Notice kind="error">{formError}</Notice>}
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[9px] font-medium text-slate-400">
                  Event Name
                  <input
                    required
                    maxLength={200}
                    value={draft.name}
                    onChange={(event) => setField("name", event.target.value)}
                    placeholder="Event name"
                    className={inputClass}
                  />
                </label>
                <label className="text-[9px] font-medium text-slate-400">
                  Event Code (Unique)
                  <input
                    required
                    maxLength={50}
                    value={draft.eventCode}
                    onChange={(event) => setField("eventCode", event.target.value)}
                    placeholder="SP-2026-011"
                    className={inputClass}
                  />
                </label>
              </div>
              <label className="block text-[9px] font-medium text-slate-400">
                Venue Location
                <input
                  required
                  maxLength={200}
                  value={draft.venue}
                  onChange={(event) => setField("venue", event.target.value)}
                  placeholder="BIEC Convention Centre"
                  className={inputClass}
                />
              </label>
              <label className="block text-[9px] font-medium text-slate-400">
                City Selector
                <select
                  required
                  value={draft.city}
                  onChange={(event) => setField("city", event.target.value)}
                  className={inputClass}
                >
                  {cityOptions.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </label>
              <label className="block text-[9px] font-medium text-slate-400">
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
              <label className="block text-[9px] font-medium text-slate-400">
                Date &amp; Time Picker
                <span className="relative mt-1.5 block">
                  <CalendarDays aria-hidden="true" className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    type="datetime-local"
                    value={draft.dateTime}
                    onChange={(event) => setField("dateTime", event.target.value)}
                    className={`${inputClass} pl-9`}
                  />
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-[9px] font-medium text-slate-400">
                  Ticket Price (INR ₹)
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={draft.ticketPrice}
                    onChange={(event) => setField("ticketPrice", event.target.value)}
                    placeholder="499"
                    className={inputClass}
                  />
                </label>
                <label className="text-[9px] font-medium text-slate-400">
                  Total Seats Capacity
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
                    placeholder="120"
                    className={inputClass}
                  />
                </label>
              </div>
              {editingId && (
                <p className="text-[9px] text-slate-400">
                  Existing available seats and total capacity are preserved while editing.
                </p>
              )}
              <div className="flex gap-2 border-t border-slate-700 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E05A47] px-3 text-[10px] font-bold text-white transition hover:bg-[#C84B39] disabled:opacity-60"
                >
                  {saving ? <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" /> : editingId ? <Check aria-hidden="true" className="size-3.5" /> : <Plus aria-hidden="true" className="size-3.5" />}
                  {saving ? "Saving…" : editingId ? "Save Changes" : "Save Event"}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-600 px-3 text-[10px] font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
