import {
  ArrowDownRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  Mail,
  MapPin,
  Minus,
  Plus,
  Ticket,
  UserRound
} from "lucide-react";
import { Link } from "react-router-dom";
import type { EventRecord, User } from "../api/types";
import { formatINR } from "../utils/currency";

export interface BookingConfirmation {
  id: string;
  totalPrice: number;
  tickets: number;
  event: EventRecord;
}

interface CheckoutDrawerProps {
  selectedEvent: EventRecord | null;
  user: User | null;
  tickets: number;
  submitting: boolean;
  confirmation: BookingConfirmation | null;
  onTicketChange: (tickets: number) => void;
  onConfirm: () => void;
}

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));

export function CheckoutDrawer({
  selectedEvent,
  user,
  tickets,
  submitting,
  confirmation,
  onTicketChange,
  onConfirm
}: CheckoutDrawerProps) {
  return (
    <aside className="xl:sticky xl:top-8">
      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-800">YOUR NEXT PLAN</p>
            <h2 className="mt-1 font-display text-xl text-emerald-950">Secure checkout</h2>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-emerald-50 text-emerald-800">
            <Ticket aria-hidden="true" className="size-4" />[[[[[[[[[[[[[[[[[[[[======-------------------------------------------------------------0000098 ]]]]]]]]]]]]]]]]]]]]
          </span>
        </div>
        <div className="space-y-5 p-5">
          {confirmation ? (
            <div className="space-y-4" role="status">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <CheckCircle2 aria-hidden="true" className="size-8 text-emerald-700" />
                <h3 className="mt-3 font-display text-2xl text-emerald-950">Booking Confirmed</h3>
                <p className="mt-1 text-xs leading-5 text-emerald-900">
                  Your e-ticket is ready. Keep this booking reference handy.
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">BOOKING REFERENCE</p>
                <p className="mt-1 font-mono text-lg font-bold text-zinc-900">#{confirmation.id.slice(-8)}</p>
              </div>
              <div>
                <h3 className="font-display text-xl leading-tight text-zinc-900">{confirmation.event.name}</h3>
                <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-zinc-500">
                  <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-emerald-800" />
                  {confirmation.event.venue}
                </p>
                <p className="mt-1 flex items-start gap-2 text-xs leading-5 text-zinc-500">
                  <CalendarDays aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-emerald-800" />
                  {dateLabel(confirmation.event.dateTime)}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-stone-200 pt-3 text-xs">
                <span className="text-zinc-500">{confirmation.tickets} e-ticket{confirmation.tickets === 1 ? "" : "s"}</span>
                <span className="font-bold text-zinc-900">{formatINR(confirmation.totalPrice)}</span>
              </div>
              <Link
                to="/my-passes"
                className="flex w-full items-center justify-center rounded-lg bg-[#0F5132] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0B3B24]"
              >
                View My Passes
              </Link>
            </div>
          ) : selectedEvent ? (
            <>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">SELECTED EVENT</p>
                <h3 className="mt-1 font-display text-xl leading-tight text-zinc-900">{selectedEvent.name}</h3>
                <p className="mt-1 text-xs text-zinc-500">
                  {selectedEvent.venue} · {dateLabel(selectedEvent.dateTime)}
                </p>
              </div>
              {user && (
                <div className="rounded-lg border border-stone-200 bg-[#F7F6F2] p-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">ATTENDEE</p>
                  <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-zinc-800">
                    <UserRound aria-hidden="true" className="size-3.5 text-emerald-800" />
                    {user.name}
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                    <Mail aria-hidden="true" className="size-3.5 text-emerald-800" />
                    {user.email}
                  </p>
                </div>
              )}
              <div className="flex items-center justify-between rounded-lg bg-[#F7F6F2] p-3">
                <div>
                  <p className="text-xs font-semibold text-zinc-800">Tickets</p>
                  <p className="mt-0.5 text-[10px] text-zinc-400">Up to {selectedEvent.seatsAvailable} available</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Remove one ticket"
                    disabled={tickets <= 1}
                    onClick={() => onTicketChange(tickets - 1)}
                    className="grid size-8 place-items-center rounded-full border border-stone-200 bg-white text-zinc-600 disabled:opacity-40"
                  >
                    <Minus aria-hidden="true" className="size-3.5" />
                  </button>
                  <span aria-live="polite" className="w-5 text-center text-sm font-bold text-zinc-900">{tickets}</span>
                  <button
                    type="button"
                    aria-label="Add one ticket"
                    disabled={tickets >= selectedEvent.seatsAvailable}
                    onClick={() => onTicketChange(tickets + 1)}
                    className="grid size-8 place-items-center rounded-full border border-stone-200 bg-white text-zinc-600 disabled:opacity-40"
                  >
                    <Plus aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="space-y-2 border-t border-dashed border-stone-200 pt-4">
                <div className="flex justify-between gap-3 text-xs text-zinc-500">
                  <span>Base Ticket</span>
                  <span>{formatINR(selectedEvent.ticketPrice)} × {tickets}</span>
                </div>
                <div className="flex justify-between gap-3 text-xs text-zinc-500">
                  <span>Platform Convenience Fee</span>
                  <span className="whitespace-nowrap">₹0.00 (Waived)</span>
                </div>
                <div className="flex items-end justify-between border-t border-stone-100 pt-3">
                  <span className="text-sm font-semibold text-zinc-700">Total</span>
                  <span className="font-display text-3xl text-zinc-900">
                    {formatINR(selectedEvent.ticketPrice * tickets)}
                  </span>
                </div>
                <p className="text-[10px] leading-4 text-zinc-400">
                  No hidden fees. Your total is locked when your booking is confirmed.
                </p>
              </div>
              <button
                type="button"
                onClick={onConfirm}
                disabled={submitting || selectedEvent.seatsAvailable === 0}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#0B3B24] disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-zinc-400"
              >
                {submitting ? (
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <ArrowDownRight aria-hidden="true" className="size-4" />
                )}
                {user ? "Confirm Booking" : "Sign in to book"}
              </button>
              <p className="text-center text-[10px] leading-4 text-zinc-400">
                Secure checkout · Your e-ticket will appear in My Passes
              </p>
            </>
          ) : (
            <div className="py-7 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-stone-100 text-zinc-400">
                <Ticket aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-3 font-display text-lg text-zinc-800">Choose an event</h3>
              <p className="mx-auto mt-1 max-w-48 text-xs leading-5 text-zinc-500">
                Select an event to see the price and checkout details.
              </p>
              <ChevronDown aria-hidden="true" className="mx-auto mt-4 size-4 text-amber-600" />
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 px-4 py-3 text-[11px] leading-5 text-amber-900">
        <CalendarDays aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        Plans change. You can cancel confirmed tickets until the event begins.
      </div>
    </aside>
  );
}
