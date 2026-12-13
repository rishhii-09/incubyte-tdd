import {
  CalendarDays,
  CircleHelp,
  LoaderCircle,
  MapPin,
  Printer,
  TicketCheck,
  UserRound,
  X,
  type LucideIcon
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ApiError } from "../api/apiClient";
import { bookingsApi } from "../api/bookings";
import type { BookingRecord } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { Notice } from "../components/Notice";
import { formatINR } from "../utils/currency";
import { EVENT_CITIES } from "../utils/event-cities";
import {
  getBookingPaymentDetails,
  type BookingPaymentDetails
} from "../utils/booking-payments";

const dateTimeLabel = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));

function loadStoredPaymentDetails(): {
  details: BookingPaymentDetails[];
  error: string;
} {
  try {
    return { details: getBookingPaymentDetails(), error: "" };
  } catch (requestError) {
    return {
      details: [],
      error:
        requestError instanceof Error
          ? requestError.message
          : "Saved payment methods could not be read."
    };
  }
}

function cityFromVenue(venue: string): string {
  const city = EVENT_CITIES.find((item) =>
    venue.toLowerCase().includes(item.toLowerCase())
  );
  return city ?? venue.split(",").at(-1)?.trim() ?? "City unavailable";
}

interface SummaryCardProps {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
}

function SummaryCard({ label, value, detail, icon: Icon }: SummaryCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 font-display text-2xl tracking-tight text-slate-950">{value}</p>
          <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#E05A47]/10 text-[#B83B2A]">
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </div>
    </article>
  );
}

export function ProfilePage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [storedPayment] = useState(loadStoredPaymentDetails);
  const paymentDetails = storedPayment.details;
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    bookingsApi
      .listMine()
      .then((results) => {
        if (!active) return;
        setBookings(results);
        setError("");
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Booking history could not be loaded."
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

  const activePasses = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          booking.status === "CONFIRMED" &&
          Boolean(
            booking.event &&
              Date.parse(booking.event.dateTime) > now
          )
      ).length,
    [bookings, now]
  );
  const cancelledBookings = useMemo(
    () => bookings.filter((booking) => booking.status === "CANCELLED").length,
    [bookings]
  );
  const totalSpent = useMemo(
    () =>
      bookings.reduce(
        (sum, booking) =>
          booking.status === "CONFIRMED" ? sum + booking.totalPrice : sum,
        0
      ),
    [bookings]
  );

  const cancelBooking = async (booking: BookingRecord) => {
    if (!window.confirm(`Cancel your booking for ${booking.event?.name ?? "this event"}?`)) {
      return;
    }

    setCancellingId(booking.id);
    setError("");
    setSuccess("");
    try {
      const updated = await bookingsApi.cancel(booking.id);
      setBookings((current) =>
        current.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item
        )
      );
      setNow(Date.now());
      setSuccess("Booking cancelled. The event seats have been returned.");
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "This booking could not be cancelled."
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[#111927] text-2xl font-bold text-white">
          {user.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B83B2A]">
            ATTENDEE PROFILE
          </p>
          <h1 className="mt-1 truncate font-display text-3xl tracking-tight text-slate-950 sm:text-4xl">
            {user.name}
          </h1>
          <p className="mt-1 break-all text-sm text-slate-600">{user.email}</p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E05A47]/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-[#B83B2A]">
          <UserRound aria-hidden="true" className="size-3.5" />
          {user.role}
        </span>
      </header>

      <section aria-label="Booking summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Bookings"
          value={String(bookings.length)}
          detail="All-time booking records"
          icon={TicketCheck}
        />
        <SummaryCard
          label="Active Passes"
          value={String(activePasses)}
          detail="Confirmed bookings"
          icon={CalendarDays}
        />
        <SummaryCard
          label="Cancelled"
          value={String(cancelledBookings)}
          detail="Cancelled booking records"
          icon={X}
        />
        <SummaryCard
          label="Total Spent (₹)"
          value={formatINR(totalSpent)}
          detail="Confirmed bookings only"
          icon={TicketCheck}
        />
      </section>

      {error && <Notice kind="error">{error}</Notice>}
      {storedPayment.error && <Notice kind="error">{storedPayment.error}</Notice>}
      {success && <Notice kind="success">{success}</Notice>}

      <section aria-label="Complete booking history" className="space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B83B2A]">
            YOUR ACCOUNT
          </p>
          <h2 className="mt-1 font-display text-2xl text-slate-950">
            Complete Booking History
          </h2>
        </div>

        {loading ? (
          <div className="grid min-h-48 place-items-center rounded-xl border border-slate-200 bg-white">
            <LoaderCircle aria-label="Loading booking history" className="size-7 animate-spin text-[#E05A47]" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <CircleHelp className="mx-auto size-8 text-slate-300" />
            <h3 className="mt-3 font-display text-xl text-slate-950">No bookings yet</h3>
            <p className="mt-1 text-sm text-slate-600">Confirmed and cancelled records will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((booking) => {
              const event = booking.event;
              const canCancel =
                booking.status === "CONFIRMED" &&
                Boolean(event && new Date(event.dateTime).getTime() > now);
              const paymentMethod = paymentDetails.find(
                (detail) => detail.bookingId === booking.id
              )?.paymentMethod;

              return (
                <article
                  key={booking.id}
                  className="printable-pass overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-5 p-4 sm:p-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                          booking.status === "CONFIRMED"
                            ? "bg-[#E05A47]/10 text-[#B83B2A]"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {booking.status}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-slate-500">
                          Booking Ref #{booking.id.slice(-8)}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl leading-tight text-slate-950">
                        {event?.name ?? "Event details unavailable"}
                      </h3>
                      <div className="mt-3 grid gap-x-6 gap-y-2 text-xs text-slate-600 sm:grid-cols-2">
                        <p className="flex items-start gap-2">
                          <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#B83B2A]" />
                          <span>
                            <span className="font-semibold text-slate-800">Venue:</span>{" "}
                            {event?.venue ?? "Unavailable"}
                            <span className="block text-slate-500">
                              City: {event ? cityFromVenue(event.venue) : "Unavailable"}
                            </span>
                          </span>
                        </p>
                        <p className="flex items-start gap-2">
                          <CalendarDays aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#B83B2A]" />
                          <span>
                            <span className="font-semibold text-slate-800">Event date:</span>{" "}
                            {event ? dateTimeLabel(event.dateTime) : "Unavailable"}
                          </span>
                        </p>
                        <p>
                          <span className="font-semibold text-slate-800">Booked on:</span>{" "}
                          {dateTimeLabel(booking.bookedAt)}
                        </p>
                        <p>
                          <span className="font-semibold text-slate-800">Ticket quantity:</span>{" "}
                          {booking.tickets}
                        </p>
                        <p>
                          <span className="font-semibold text-slate-800">Payment method:</span>{" "}
                          {paymentMethod ?? "Not recorded"}
                        </p>
                        <p>
                          <span className="font-semibold text-slate-800">Locked total:</span>{" "}
                          <span className="font-bold text-slate-950">{formatINR(booking.totalPrice)}</span>
                        </p>
                      </div>
                    </div>
                    <div className="no-print flex shrink-0 flex-wrap gap-2 lg:justify-end">
                      {canCancel && (
                        <button
                          type="button"
                          disabled={cancellingId === booking.id}
                          onClick={() => void cancelBooking(booking)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#E05A47] hover:bg-[#E05A47]/10 hover:text-[#B83B2A] disabled:opacity-50"
                        >
                          {cancellingId === booking.id
                            ? <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
                            : <X aria-hidden="true" className="size-3.5" />}
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#E05A47] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#C84B39]"
                      >
                        <Printer aria-hidden="true" className="size-3.5" />
                        Print Pass
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
