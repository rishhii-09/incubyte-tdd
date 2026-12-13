import {
  CalendarDays,
  Check,
  CircleHelp,
  LoaderCircle,
  MapPin,
  Search,
  Ticket
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { BookingConfirmation } from "../components/CheckoutDrawer";
import { CheckoutDrawer } from "../components/CheckoutDrawer";
import { ApiError } from "../api/apiClient";
import { eventsApi } from "../api/events";
import type { EventRecord } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { Notice } from "../components/Notice";
import { formatINR } from "../utils/currency";
import { EVENT_CATEGORIES } from "../utils/event-categories";
import { EVENT_CITIES } from "../utils/event-cities";
import {
  saveBookingPaymentDetails,
  type PaymentMethod
} from "../utils/booking-payments";

const categories = ["All", ...EVENT_CATEGORIES] as const;
const cities = ["All Cities", ...EVENT_CITIES] as const;
type CategoryFilter = (typeof categories)[number];
type CityFilter = (typeof cities)[number];

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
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
  const [city, setCity] = useState<CityFilter>("All Cities");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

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

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const eventHasStarted = (dateTime: string) => Date.parse(dateTime) <= now;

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
        (city === "All Cities" ||
          event.venue.toLowerCase().includes(city.toLowerCase())) &&
        (!fromDate || day >= fromDate) &&
        (!toDate || day <= toDate) &&
        (cap === null || event.ticketPrice <= cap)
      );
    });
  }, [category, city, events, fromDate, maxPrice, search, toDate]);

  const chooseEvent = (event: EventRecord) => {
    setSelectedEvent(event);
    setTickets(1);
    setNotice("");
    setConfirmation(null);
  };

  const changeTickets = (next: number) => {
    if (!selectedEvent) return;
    setTickets(Math.max(1, Math.min(selectedEvent.seatsAvailable, next)));
  };

  const confirmBooking = async (paymentMethod: PaymentMethod) => {
    if (!selectedEvent) return;
    if (!user) {
      navigate("/login");
      return;
    }

    setSubmitting(true);
    setNotice("");
    try {
      const booking = await eventsApi.book(selectedEvent.id, tickets);
      let paymentStorageWarning: string | undefined;
      try {
        saveBookingPaymentDetails({ bookingId: booking.id, paymentMethod });
      } catch {
        paymentStorageWarning =
          "Booking confirmed, but the payment method could not be saved in this browser.";
      }
      setConfirmation({
        ...booking,
        event: selectedEvent,
        paymentMethod,
        paymentStorageWarning
      });
      setTickets(1);
      setLoading(true);
      await loadEvents();
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : "Booking could not be completed.");
    } finally {
      setSubmitting(false);
    }
  };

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
              Find a moment worth keeping.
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
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:min-w-64 xl:max-w-sm">
              <Search aria-hidden="true" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
              <input
                aria-label="Search name or venue"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search events or venues"
                className="h-11 w-full rounded-lg border border-stone-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </div>
            <label className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 text-xs font-semibold text-zinc-600">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-emerald-800" />
              <span className="sr-only">Location / City</span>
              <select
                aria-label="Location / City"
                value={city}
                onChange={(event) => setCity(event.target.value as CityFilter)}
                className="h-11 min-w-36 bg-transparent text-sm outline-none"
              >
                {cities.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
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
                    ? "border-[#0F5132] bg-[#0F5132] text-white"
                    : "border-stone-200 bg-white text-zinc-600 hover:border-emerald-600 hover:text-emerald-950"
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
              className="h-9 rounded-md border border-stone-200 px-2 text-xs font-medium normal-case tracking-normal text-zinc-800 outline-none focus:border-emerald-600"
            />
          </label>
          <label className="flex min-w-36 flex-1 flex-col gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            To
            <input
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="h-9 rounded-md border border-stone-200 px-2 text-xs font-medium normal-case tracking-normal text-zinc-800 outline-none focus:border-emerald-600"
            />
          </label>
          <label className="flex min-w-32 flex-1 flex-col gap-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-500 sm:max-w-44">
            Max price
            <span className="relative">
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="₹ Any"
                className="h-9 w-full rounded-md border border-stone-200 px-2 text-xs font-medium normal-case tracking-normal text-zinc-800 outline-none focus:border-emerald-600"
              />
            </span>
          </label>
          <span className="ml-auto pb-2 text-xs text-zinc-400">
            {filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}
          </span>
        </div>
      </section>

      {notice && <Notice kind="error">{notice}</Notice>}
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
                    ? "border-amber-300 bg-amber-50/50 ring-2 ring-amber-100"
                    : "border-stone-200"
                }`}
              >
                <div className="flex min-w-0 gap-4 p-5 sm:gap-5 sm:p-6">
                  <div className="hidden w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-stone-100 text-center sm:flex">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">
                      {new Intl.DateTimeFormat("en-IN", { month: "short" }).format(new Date(event.dateTime))}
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
                    <p className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                      event.seatsAvailable === 0
                        ? "border-rose-200 bg-rose-50 text-rose-700"
                        : event.seatsAvailable <= 4
                          ? "border-amber-300 bg-amber-50 font-semibold text-amber-900"
                          : "border-transparent text-zinc-400"
                    }`}>
                      {event.seatsAvailable === 0
                        ? "Sold out"
                        : event.seatsAvailable <= 4
                          ? `Only ${event.seatsAvailable} seats left`
                          : `${event.seatsAvailable} seats left`}
                    </p>
                  </div>
                </div>
                <div className="ticket-notch relative flex items-center justify-between border-t border-dashed border-stone-300 bg-stone-50/80 px-5 py-4 sm:flex-col sm:items-start sm:justify-center sm:border-l-2 sm:border-t-0 sm:border-dashed sm:border-stone-300 sm:px-6">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">FROM</p>
                    <p className="mt-1 font-display text-2xl text-zinc-900">
                      {formatINR(event.ticketPrice)}
                      <span className="ml-1 font-sans text-xs text-zinc-400">/ pass</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={event.seatsAvailable === 0 || eventHasStarted(event.dateTime)}
                    onClick={() => chooseEvent(event)}
                    aria-label={`Book ${event.name}`}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition sm:mt-4 ${
                      event.seatsAvailable === 0 || eventHasStarted(event.dateTime)
                        ? "bg-stone-200 text-zinc-400"
                        : "bg-[#0F5132] text-white hover:bg-[#0B3B24]"
                    }`}
                  >
                    {selectedEvent?.id === event.id ? (
                      <Check aria-hidden="true" className="size-3.5" />
                    ) : (
                      <Ticket aria-hidden="true" className="size-3.5" />
                    )}
                    {event.seatsAvailable === 0
                      ? "Sold Out"
                      : eventHasStarted(event.dateTime)
                        ? "Started"
                        : "Book"}
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        <CheckoutDrawer
          selectedEvent={selectedEvent}
          eventStarted={selectedEvent ? eventHasStarted(selectedEvent.dateTime) : false}
          user={user}
          tickets={tickets}
          submitting={submitting}
          confirmation={confirmation}
          onTicketChange={changeTickets}
          onConfirm={(paymentMethod) => void confirmBooking(paymentMethod)}
        />
      </div>
    </div>
  );
}
