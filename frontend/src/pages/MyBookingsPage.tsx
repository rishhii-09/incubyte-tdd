import {
  CalendarDays,
  CircleHelp,
  LoaderCircle,
  MapPin,
  Printer,
  TicketCheck,
  X
} from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError } from "../api/apiClient";
import { bookingsApi } from "../api/bookings";
import type { BookingRecord } from "../api/types";
import { Notice } from "../components/Notice";
import { formatINR } from "../utils/currency";
import { getBookingPaymentMethods } from "../utils/booking-payments";
import { getPassDensity } from "../utils/pass-preferences";

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));

function loadStoredPaymentMethods(): {
  methods: Record<string, string>;
  error: string;
} {
  try {
    return { methods: getBookingPaymentMethods(), error: "" };
  } catch (requestError) {
    return {
      methods: {},
      error:
        requestError instanceof Error
          ? requestError.message
          : "Saved payment methods could not be read."
    };
  }
}

function TicketCode({ bookingId }: { bookingId: string }) {
  const size = 11;
  const cells = Array.from({ length: size * size }, (_, index) => {
    const row = Math.floor(index / size);
    const column = index % size;
    const finder = [
      [0, 0],
      [0, size - 7],
      [size - 7, 0]
    ].find(([top, left]) => row >= top && row < top + 7 && column >= left && column < left + 7);

    if (finder) {
      const localRow = row - finder[0];
      const localColumn = column - finder[1];
      return (
        localRow === 0 ||
        localRow === 6 ||
        localColumn === 0 ||
        localColumn === 6 ||
        (localRow >= 2 && localRow <= 4 && localColumn >= 2 && localColumn <= 4)
      );
    }

    const character = bookingId.charCodeAt(index % bookingId.length);
    return (character + row * 11 + column * 13) % 2 === 0;
  });

  return (
    <div
      role="img"
      aria-label={`Decorative ticket code for booking ${bookingId}`}
      className="grid size-[76px] shrink-0 grid-cols-11 gap-px border border-slate-200 bg-white p-1"
    >
      {cells.map((isDark, index) => (
        <span key={index} className={isDark ? "bg-zinc-900" : "bg-white"} />
      ))}
    </div>
  );
}

export function MyBookingsPage() {
  const [density] = useState(getPassDensity);
  const [storedPayment] = useState(loadStoredPaymentMethods);
  const paymentMethods = storedPayment.methods;
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [now, setNow] = useState(0);

  useEffect(() => {
    let active = true;
    bookingsApi
      .listMine()
      .then((results) => {
        if (!active) return;
        setBookings(results);
        setNow(Date.now());
        setError("");
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Your passes could not be loaded."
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

  const cancelPass = async (booking: BookingRecord) => {
    if (!window.confirm(`Cancel your pass for ${booking.event?.name ?? "this event"}?`)) {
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
      setSuccess("Your pass was cancelled. The seats have been returned to the event.");
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "This pass could not be cancelled."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedCount = bookings.filter((booking) => booking.status === "CONFIRMED").length;

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#B83B2A]">
            YOUR BOOKINGS
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight text-slate-950">
            My Bookings
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            View your upcoming events, confirmed tickets, and past bookings.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start rounded-xl border border-slate-200 bg-white px-4 py-3 sm:self-auto">
          <span className="grid size-9 place-items-center rounded-full bg-[#E05A47]/10 text-[#B83B2A]">
            <TicketCheck aria-hidden="true" className="size-4" />
          </span>
          <div>
            <p className="font-display text-xl leading-none text-slate-950">{confirmedCount}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">active passes</p>
          </div>
        </div>
      </header>

      {error && <Notice kind="error">{error}</Notice>}
      {storedPayment.error && <Notice kind="error">{storedPayment.error}</Notice>}
      {success && <Notice kind="success">{success}</Notice>}

      {loading ? (
        <div className="grid min-h-56 place-items-center rounded-xl border border-slate-200 bg-white">
          <LoaderCircle aria-label="Loading passes" className="size-7 animate-spin text-[#E05A47]" />
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <CircleHelp className="mx-auto size-9 text-slate-300" />
          <h2 className="mt-4 font-display text-2xl text-slate-950">No bookings yet</h2>
          <p className="mt-2 text-sm text-slate-600">Bookings appear here after checkout is confirmed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.event;
            const canCancel =
              booking.status === "CONFIRMED" &&
              Boolean(event && new Date(event.dateTime).getTime() > now);
            return (
              <article
                key={booking.id}
                className="printable-pass grid overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:grid-cols-[minmax(0,1fr)_240px]"
              >
                <div className={`flex gap-4 sm:gap-6 ${
                  density === "compact" ? "p-4 sm:p-4" : "p-5 sm:p-6"
                }`}>
                  <div className="hidden w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-slate-100 sm:flex">
                    <TicketCheck aria-hidden="true" className="size-5 text-[#B83B2A]" />
                    <span className="mt-1 text-[8px] font-bold uppercase tracking-widest text-zinc-400">
                      PASS
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                        booking.status === "CONFIRMED"
                          ? "bg-[#E05A47]/10 text-[#B83B2A]"
                          : "bg-slate-100 text-slate-500"
                      }`}>
                        {booking.status}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">#{booking.id.slice(-8)}</span>
                    </div>
                    <h2 className="mt-2 truncate font-display text-2xl leading-tight text-slate-950">
                      {event?.name ?? "Event pass"}
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
                      {event && (
                        <>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin aria-hidden="true" className="size-3.5 text-[#B83B2A]" />
                            {event.venue}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays aria-hidden="true" className="size-3.5 text-[#B83B2A]" />
                            {dateLabel(event.dateTime)}
                          </span>
                        </>
                      )}
                    </div>
                    <p className="mt-3 text-xs text-slate-600">
                      {booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}
                      <span className="mx-2 text-stone-300">·</span>
                      Booked {dateLabel(booking.bookedAt)}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Payment method:{" "}
                      <span className="font-semibold text-slate-800">
                        {paymentMethods[booking.id] ?? "UPI"}
                      </span>
                    </p>
                  </div>
                </div>
                <div className={`ticket-notch relative flex items-center justify-between border-t border-dashed border-slate-300 bg-[#F3F4F8] px-5 py-4 sm:flex-col sm:items-start sm:justify-center sm:border-l-2 sm:border-t-0 ${
                  density === "compact" ? "sm:px-4" : "sm:px-6"
                }`}>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                      LOCKED TOTAL
                    </p>
                    <p className="mt-1 font-display text-3xl text-slate-950">
                      {formatINR(booking.totalPrice)}
                    </p>
                  </div>
                  {booking.status === "CONFIRMED" && (
                    <div className="mt-4 flex items-center gap-3">
                      <TicketCode bookingId={booking.id} />
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-500">E-TICKET CODE</p>
                        <p className="mt-1 font-mono text-xs font-bold text-slate-800">#{booking.id.slice(-8)}</p>
                      </div>
                    </div>
                  )}
                  {canCancel && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => void cancelPass(booking)}
                      className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#E05A47] hover:bg-[#E05A47]/10 hover:text-[#B83B2A] disabled:opacity-50 sm:mt-4"
                    >
                      {cancellingId === booking.id ? (
                        <LoaderCircle className="size-3.5 animate-spin" />
                      ) : (
                        <X aria-hidden="true" className="size-3.5" />
                      )}
                      Cancel Pass
                    </button>
                  )}
                  {booking.status === "CONFIRMED" && !canCancel && (
                    <p className="no-print text-[10px] text-slate-500 sm:mt-3">Event has started</p>
                  )}
                  {booking.status === "CONFIRMED" && (
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="no-print mt-4 inline-flex items-center gap-2 rounded-lg bg-[#E05A47] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#C84B39]"
                    >
                      <Printer aria-hidden="true" className="size-3.5" />
                      Print / Save Pass
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
