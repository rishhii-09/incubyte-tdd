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
import { useState } from "react";
import type { EventRecord, User } from "../api/types";
import { formatINR } from "../utils/currency";
import type { PaymentMethod } from "../utils/booking-payments";

export interface BookingConfirmation {
  id: string;
  totalPrice: number;
  tickets: number;
  event: EventRecord;
  paymentMethod: PaymentMethod;
  paymentStorageWarning?: string;
}

interface CheckoutDrawerProps {
  selectedEvent: EventRecord | null;
  eventStarted: boolean;
  user: User | null;
  tickets: number;
  submitting: boolean;
  confirmation: BookingConfirmation | null;
  onTicketChange: (tickets: number) => void;
  onConfirm: (paymentMethod: PaymentMethod) => void;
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
  eventStarted,
  user,
  tickets,
  submitting,
  confirmation,
  onTicketChange,
  onConfirm
}: CheckoutDrawerProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [upiId, setUpiId] = useState("");
  const [bank, setBank] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const totalPrice = selectedEvent ? selectedEvent.ticketPrice * tickets : 0;

  const confirmPayment = () => {
    setPaymentError("");
    if (paymentMethod === "UPI" && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      setPaymentError("Enter a valid UPI ID to continue.");
      return;
    }
    if (paymentMethod === "NetBanking" && !bank) {
      setPaymentError("Choose a bank to continue.");
      return;
    }
    onConfirm(paymentMethod);
  };

  return (
    <aside className="xl:sticky xl:top-8">
      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-800">YOUR NEXT PLAN</p>
            <h2 className="mt-1 font-display text-xl text-emerald-950">Secure checkout</h2>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-emerald-50 text-emerald-800">
            <Ticket aria-hidden="true" className="size-4" />
          </span>
        </div>
        <div className="space-y-5 p-5">
          {confirmation ? (
            <div className="space-y-4" role="status">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <CheckCircle2 aria-hidden="true" className="size-8 text-emerald-700" />
                <h3 className="mt-3 font-display text-xl text-emerald-950">
                  Payment Successful &amp; Booking Confirmed
                </h3>
                <p className="mt-1 text-xs leading-5 text-emerald-900">
                  Your e-ticket is ready. Keep this booking reference handy.
                </p>
                <p className="mt-2 text-[10px] leading-4 text-emerald-800">
                  Demo checkout only — no payment was charged.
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
              <p className="text-xs text-zinc-500">
                Payment method: <span className="font-semibold text-zinc-800">{confirmation.paymentMethod}</span>
              </p>
              {confirmation.paymentStorageWarning && (
                <p role="alert" className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  {confirmation.paymentStorageWarning}
                </p>
              )}
              <Link
                to="/profile"
                className="flex w-full items-center justify-center rounded-lg bg-[#0F5132] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0B3B24]"
              >
                View Booking Receipt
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
              <fieldset className="space-y-3">
                <legend className="text-xs font-semibold text-zinc-800">Payment Method</legend>
                <div role="radiogroup" aria-label="Payment Method" className="grid grid-cols-3 gap-2">
                  {(["UPI", "Card", "NetBanking"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === method}
                      onClick={() => {
                        setPaymentMethod(method);
                        setPaymentError("");
                      }}
                      className={`min-h-10 rounded-lg border px-2 py-2 text-[11px] font-semibold transition ${
                        paymentMethod === method
                          ? "border-amber-300 bg-amber-50 text-amber-900"
                          : "border-stone-200 bg-white text-zinc-600 hover:border-emerald-700"
                      }`}
                    >
                      {method === "NetBanking" ? "NetBanking" : method}
                    </button>
                  ))}
                </div>
                {paymentMethod === "UPI" && (
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    UPI ID
                    <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] text-emerald-800">
                      Instant
                    </span>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(event) => {
                        setUpiId(event.target.value);
                        setPaymentError("");
                      }}
                      placeholder="priya@okaxis"
                      autoComplete="off"
                      className="mt-2 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm font-normal normal-case tracking-normal text-zinc-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                    />
                  </label>
                )}
                {paymentMethod === "Card" && (
                  <div className="flex items-center justify-between rounded-lg border border-stone-200 bg-[#F7F6F2] px-3 py-2.5 text-xs">
                    <span className="font-mono font-semibold text-zinc-800">•••• 4242</span>
                    <span className="font-semibold text-emerald-900">Visa · RuPay</span>
                  </div>
                )}
                {paymentMethod === "NetBanking" && (
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Select bank
                    <select
                      value={bank}
                      onChange={(event) => {
                        setBank(event.target.value);
                        setPaymentError("");
                      }}
                      className="mt-2 h-10 w-full rounded-lg border border-stone-200 bg-white px-3 text-sm font-normal normal-case tracking-normal text-zinc-900 outline-none focus:border-emerald-700"
                    >
                      <option value="">Choose a bank</option>
                      <option value="HDFC">HDFC</option>
                      <option value="ICICI">ICICI</option>
                      <option value="SBI">SBI</option>
                      <option value="Axis">Axis</option>
                    </select>
                  </label>
                )}
                {paymentError && <p role="alert" className="text-xs text-rose-700">{paymentError}</p>}
              </fieldset>
              <div className="space-y-2 border-t border-dashed border-stone-200 pt-4">
                <div className="flex justify-between gap-3 text-xs text-zinc-500">
                  <span>Base Ticket</span>
                  <span>{formatINR(selectedEvent.ticketPrice)} × {tickets}</span>
                </div>
                <div className="flex justify-between gap-3 text-xs text-zinc-500">
                  <span>Convenience Fee</span>
                  <span className="whitespace-nowrap">₹0.00 (Waived)</span>
                </div>
                <div className="flex items-end justify-between border-t border-stone-100 pt-3">
                  <span className="text-sm font-semibold text-zinc-700">Total</span>
                  <span className="font-display text-3xl text-zinc-900">
                    {formatINR(totalPrice)}
                  </span>
                </div>
                <p className="text-[10px] leading-4 text-zinc-400">
                  No hidden fees. Your total is locked when your booking is confirmed.
                </p>
              </div>
              <button
                type="button"
                onClick={confirmPayment}
                disabled={
                  submitting ||
                  selectedEvent.seatsAvailable === 0 ||
                  eventStarted
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F5132] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#0B3B24] disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-zinc-400"
              >
                {submitting ? (
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <ArrowDownRight aria-hidden="true" className="size-4" />
                )}
                {user ? `Confirm & Pay ${formatINR(totalPrice)}` : "Sign in to book"}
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
