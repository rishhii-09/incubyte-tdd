import {
  ArrowDownRight,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  LoaderCircle,
  MapPin,
  Minus,
  Plus,
  Search,
  Ticket
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../api/apiClient";
import { eventsApi } from "../api/events";
import type { EventRecord } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { Notice } from "../components/Notice";

const categories = ["All", "Tech", "Music", "Design", "Food"] as const;
type CategoryFilter = (typeof categories)[number];

const money = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(amount);

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));

function categoryMatches(eventCategory: string, filter: CategoryFilter): boolean {
  if (filter === "All") {
    return true;
  }
  const category = eventCategory.toLowerCase();
  return filter === "Tech"
    ? category.includes("tech")
    : category.includes(filter.toLowerCase());
}

export function EventsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const loadEvents = async () => {
    try {
      const results = await eventsApi.list();
      setLoadError("");
      setEvents(results);
      setSelectedEvent((current) =>
        current ? results.find((event) => event.id === current.id) ?? null : null
      );
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load events.");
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
        setLoadError("");
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Could not load events.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = useMemo(() => {
    const phrase = search.trim().toLowerCase();
    const cap = maxPrice === "" ? null : Number(maxPrice);
    return events.filter((event) => {
      const matchesPhrase =
        phrase.length === 0 ||
        event.name.toLowerCase().includes(phrase) ||
        event.venue.toLowerCase().includes(phrase);
      const day = new Date(event.dateTime).toISOString().slice(0, 10);
      return (
        matchesPhrase &&
        categoryMatches(event.category, category) &&
        (!fromDate || day >= fromDate) &&
        (!toDate || day <= toDate) &&
        (cap === null || event.ticketPrice <= cap)
      );
    });
  }, [category, events, fromDate, maxPrice, search, toDate]);

  const chooseEvent = (event: EventRecord) => {
    setSelectedEvent(event);
    setTickets(1);
    setNotice(null);
  };

  const changeTickets = (next: number) => {
    if (!selectedEvent) return;
    setTickets(Math.max(1, Math.min(selectedEvent.seatsAvailable, next)));
  };

  const confirmBooking = async () => {
    if (!selectedEvent) return;
    if (!user) {
      navigate("/login");
      return;
    }

    setSubmitting(true);
    setNotice(null);
    try {
      const booking = await eventsApi.book(selectedEvent.id, tickets);
      setNotice({
        kind: "success",
        text: `Pass confirmed — ${tickets} ticket${tickets === 1 ? "" : "s"} for ${money(booking.totalPrice)}.`
      });
      setTickets(1);
      setLoading(true);
      await loadEvents();
    } catch (error) {
      setNotice({
        kind: "error",
        text: error instanceof ApiError ? error.message : "Booking could not be completed."
      });
    } finally {
      setSubmitting(false);
    }
  };

  const totalPrice = selectedEvent ? selectedEvent.ticketPrice * tickets : 0;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-stone-200 bg-white px-6 py-7 shadow-sm sm:px-9 sm:py-9">
        <div className="paper-grain absolute -right-10 -top-14 size-56 rounded-full opacity-[0.12]" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
              <span className="h-px w-7 bg-amber-500" />
              The city is your venue
            </p>
            <h1 className="max-w-2xl font-display text-4xl leading-[1.05] tracking-tight text-zinc-900 sm:text-5xl">
              Find a moment
              <br />
              <span className="italic text-amber-700">worth keeping.</span>
            </h1>
          </div>
          <p className="max-w-xs text-sm leading-6 text-zinc-500">
            Good nights, bright ideas, and the people you came to see. Your next story starts here.
          </p>
        </div>
        <div className="absolute bottom-0 right-0 hidden translate-x-1/4 translate-y-1/3 text-[190px] leading-none text-amber-50 md:block">
          ✳
        </div>
      </section>

      <section aria-label="Event filters" className="space-y-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-sm">
            <Search aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input
              aria-label="Search name or venue"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search events or venues"
              className="h-11 w-full rounded-lg border border-stone-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Event categories">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  category === item
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-stone-200 bg-white text-zinc-600 hover:border-amber-400 hover:text-zinc-900"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-stone-200 bg-white p-3 sm:p-4">
          <label className="flex min-w-36 flex-1 flex-col gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            From
            <input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="h-9 rounded-md border border-stone-200 px-2 text-xs font-medium normal-case tracking-normal text-zinc-800 outline-none focus:border-amber-500"
            />
          </label>
          <label className="flex min-w-36 flex-1 flex-col gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            To
            <input
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="h-9 rounded-md border border-stone-200 px-2 text-xs font-medium normal-case tracking-normal text-zinc-800 outline-none focus:border-amber-500"
            />
          </label>
          <label className="flex min-w-32 flex-1 flex-col gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500 sm:max-w-44">
            Max price
            <span className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400">$</span>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="Any"
                className="h-9 w-full rounded-md border border-stone-200 pl-6 pr-2 text-xs font-medium normal-case tracking-normal text-zinc-800 outline-none focus:border-amber-500"
              />
            </span>
          </label>
          <span className="ml-auto pb-2 text-xs text-zinc-400">
            {filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}
          </span>
        </div>
      </section>

      {notice && <Notice kind={notice.kind}>{notice.text}</Notice>}
      {loadError && <Notice kind="error">{loadError}</Notice>}

      <div className="grid grid-cols-1 items-start gap-7 xl:grid-cols-3">
        <section className="space-y-4 xl:col-span-2" aria-label="Upcoming events">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">CURATED FOR YOU</p>
              <h2 className="mt-1 font-display text-2xl tracking-tight text-zinc-900">Upcoming events</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void loadEvents();
              }}
              className="text-xs font-semibold text-zinc-500 underline decoration-stone-300 underline-offset-4 hover:text-zinc-900"
            >
              Refresh list
            </button>
          </div>

          {loading ? (
            <div className="grid min-h-56 place-items-center rounded-xl border border-stone-200 bg-white">
              <LoaderCircle aria-label="Loading events" className="size-7 animate-spin text-amber-600" />
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
              <CircleHelp className="mx-auto size-8 text-stone-300" />
              <h3 className="mt-3 font-display text-xl text-zinc-800">No passes found</h3>
              <p className="mt-1 text-sm text-zinc-500">Try another category or loosen your filters.</p>
            </div>
          ) : (
            filteredEvents.map((event) => (
              <article
                key={event.id}
                className={`grid overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md sm:grid-cols-[minmax(0,1fr)_170px] ${
                  selectedEvent?.id === event.id
                    ? "border-amber-400 ring-2 ring-amber-100"
                    : "border-stone-200"
                }`}
              >
                <div className="flex min-w-0 gap-4 p-5 sm:gap-5 sm:p-6">
                  <div className="hidden w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-stone-100 text-center sm:flex">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">
                      {new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(event.dateTime))}
                    </span>
                    <span className="font-display text-2xl leading-tight text-zinc-900">
                      {new Date(event.dateTime).getDate()}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        {event.category}
                      </span>
                      <span className="text-[10px] font-medium uppercase tracking-widest text-zinc-400">
                        {event.eventCode}
                      </span>
                    </div>
                    <h3 className="truncate font-display text-xl leading-tight text-zinc-900 sm:text-2xl">
                      {event.name}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin aria-hidden="true" className="size-3.5 text-amber-700" />
                        {event.venue}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays aria-hidden="true" className="size-3.5 text-amber-700" />
                        {dateLabel(event.dateTime)}
                      </span>
                    </div>
                    <p className={`mt-3 text-[11px] font-medium ${
                      event.seatsAvailable === 0 ? "text-rose-600" : "text-zinc-400"
                    }`}>
                      {event.seatsAvailable === 0
                        ? "Sold out"
                        : `${event.seatsAvailable} passes remaining`}
                    </p>
                  </div>
                </div>
                <div className="ticket-notch relative flex items-center justify-between border-t border-dashed border-stone-300 bg-stone-50/80 px-5 py-4 sm:flex-col sm:items-start sm:justify-center sm:border-l-2 sm:border-t-0 sm:border-dashed sm:border-stone-300 sm:px-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">FROM</p>
                    <p className="mt-1 font-display text-2xl text-zinc-900">
                      {money(event.ticketPrice)}
                      <span className="ml-1 font-sans text-xs text-zinc-400">/ pass</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={event.seatsAvailable === 0}
                    onClick={() => chooseEvent(event)}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition sm:mt-4 ${
                      event.seatsAvailable === 0
                        ? "bg-stone-200 text-zinc-400"
                        : selectedEvent?.id === event.id
                          ? "bg-amber-500 text-zinc-950 hover:bg-amber-400"
                          : "bg-zinc-900 text-white hover:bg-zinc-700"
                    }`}
                  >
                    {selectedEvent?.id === event.id ? (
                      <Check aria-hidden="true" className="size-3.5" />
                    ) : (
                      <Ticket aria-hidden="true" className="size-3.5" />
                    )}
                    {event.seatsAvailable === 0
                      ? "Sold out"
                      : selectedEvent?.id === event.id
                        ? "Selected"
                        : "Select Pass"}
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        <aside className="xl:sticky xl:top-8">
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-700">YOUR NEXT PLAN</p>
                <h2 className="mt-1 font-display text-xl text-zinc-900">Checkout Summary</h2>
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-amber-50 text-amber-700">
                <Ticket aria-hidden="true" className="size-4" />
              </span>
            </div>
            <div className="space-y-5 p-5">
              {selectedEvent ? (
                <>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">SELECTED PASS</p>
                    <h3 className="mt-1 font-display text-xl leading-tight text-zinc-900">
                      {selectedEvent.name}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-500">
                      {selectedEvent.venue} · {dateLabel(selectedEvent.dateTime)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-stone-50 p-3">
                    <div>
                      <p className="text-xs font-semibold text-zinc-800">Tickets</p>
                      <p className="mt-0.5 text-[10px] text-zinc-400">Up to {selectedEvent.seatsAvailable} available</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Remove one ticket"
                        disabled={tickets <= 1}
                        onClick={() => changeTickets(tickets - 1)}
                        className="grid size-8 place-items-center rounded-full border border-stone-200 bg-white text-zinc-600 disabled:opacity-40"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span aria-live="polite" className="w-5 text-center text-sm font-bold text-zinc-900">
                        {tickets}
                      </span>
                      <button
                        type="button"
                        aria-label="Add one ticket"
                        disabled={tickets >= selectedEvent.seatsAvailable}
                        onClick={() => changeTickets(tickets + 1)}
                        className="grid size-8 place-items-center rounded-full border border-stone-200 bg-white text-zinc-600 disabled:opacity-40"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2 border-t border-dashed border-stone-200 pt-4">
                    <div className="flex justify-between text-xs text-zinc-500">
                      <span>{money(selectedEvent.ticketPrice)} × {tickets}</span>
                      <span>{money(totalPrice)}</span>
                    </div>
                    <div className="flex items-end justify-between">
                      <span className="text-sm font-semibold text-zinc-700">Total</span>
                      <span className="font-display text-3xl text-zinc-900">{money(totalPrice)}</span>
                    </div>
                    <p className="text-[10px] leading-4 text-zinc-400">
                      Your total is locked when your booking is confirmed.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void confirmBooking()}
                    disabled={submitting || selectedEvent.seatsAvailable === 0}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-zinc-400"
                  >
                    {submitting ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <ArrowDownRight className="size-4" />
                    )}
                    {user ? "Confirm Booking" : "Sign in to book"}
                  </button>
                  <p className="text-center text-[10px] leading-4 text-zinc-400">
                    Secure checkout · Your pass will appear in My Passes
                  </p>
                </>
              ) : (
                <div className="py-7 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-stone-100 text-zinc-400">
                    <Ticket aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-3 font-display text-lg text-zinc-800">Pick your pass</h3>
                  <p className="mx-auto mt-1 max-w-48 text-xs leading-5 text-zinc-500">
                    Choose an event to see your ticket total and checkout details.
                  </p>
                  <ChevronDown aria-hidden="true" className="mx-auto mt-4 size-4 text-amber-600" />
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 px-4 py-3 text-[11px] leading-5 text-amber-900">
            <CalendarDays aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            Plans change. You can cancel confirmed passes until the event begins.
          </div>
        </aside>
      </div>
    </div>
  );
}
