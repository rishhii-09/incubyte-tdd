import {
  ArrowLeft,
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Landmark,
  LoaderCircle,
  Mail,
  MapPin,
  Minus,
  Plus,
  Smartphone,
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
  paymentMethod: string;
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
  onConfirm: (paymentLabel: string) => void;
}

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));

const BANK_OPTIONS = ["HDFC Bank", "ICICI Bank", "SBI", "Axis Bank"] as const;

const PAYMENT_OPTIONS: ReadonlyArray<{
  id: PaymentMethod;
  label: string;
  icon: typeof Smartphone;
}> = [
  { id: "UPI", label: "UPI", icon: Smartphone },
  { id: "Card", label: "Card", icon: CreditCard },
  { id: "NetBanking", label: "NetBanking", icon: Landmark }
];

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
  const [step, setStep] = useState<"summary" | "payment">("summary");
  const [upiId, setUpiId] = useState(
    () => `${user?.email.split("@")[0] || "rishipatel092005"}@okaxis`
  );
  const [bank, setBank] = useState<string>(BANK_OPTIONS[0]);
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
    const paymentLabel =
      paymentMethod === "UPI"
        ? `UPI (${upiId.trim()})`
        : paymentMethod === "Card"
          ? "Card •••• 4242"
          : `NetBanking (${bank})`;
    onConfirm(paymentLabel);
  };

  return (
    <aside className="xl:sticky xl:top-8">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B83B2A]">BOOKING SUMMARY</p>
            <h2 className="mt-1 font-display text-xl text-slate-950">Checkout details</h2>
          </div>
          <span className="grid size-9 place-items-center rounded-full bg-[#E05A47]/10 text-[#B83B2A]">
            <Ticket aria-hidden="true" className="size-4" />
          </span>
        </div>
        <div className="space-y-5 p-5">
          {confirmation ? (
            <div className="space-y-4" role="status">
              <div className="rounded-xl border border-[#E05A47]/30 bg-[#E05A47]/10 p-4">
                <CheckCircle2 aria-hidden="true" className="size-8 text-[#B83B2A]" />
                <h3 className="mt-3 font-display text-xl text-slate-950">
                  Booking Confirmed
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-700">
                  Your booking and payment method are recorded below.
                </p>
                <p className="mt-2 text-[10px] leading-4 text-[#B83B2A]">
                  Demo checkout only — no payment was charged.
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">BOOKING REFERENCE</p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-950">#{confirmation.id.slice(-8)}</p>
              </div>
              <div>
                <h3 className="font-display text-xl leading-tight text-slate-950">{confirmation.event.name}</h3>
                <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-slate-600">
                  <MapPin aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#B83B2A]" />
                  {confirmation.event.venue}
                </p>
                <p className="mt-1 flex items-start gap-2 text-xs leading-5 text-slate-600">
                  <CalendarDays aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#B83B2A]" />
                  {dateLabel(confirmation.event.dateTime)}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3 text-xs">
                <span className="text-slate-500">{confirmation.tickets} e-ticket{confirmation.tickets === 1 ? "" : "s"}</span>
                <span className="font-bold text-slate-950">{formatINR(confirmation.totalPrice)}</span>
              </div>
              <p className="text-xs text-slate-500">
                Payment method: <span className="font-semibold text-slate-800">{confirmation.paymentMethod}</span>
              </p>
              {confirmation.paymentStorageWarning && (
                <p role="alert" className="rounded-lg bg-[#E05A47]/10 px-3 py-2 text-xs text-[#B83B2A]">
                  {confirmation.paymentStorageWarning}
                </p>
              )}
              <Link
                to="/my-passes"
                className="flex w-full items-center justify-center rounded-lg bg-[#E05A47] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#C84B39]"
              >
                View My Bookings
              </Link>
            </div>
          ) : selectedEvent ? (
            step === "summary" ? (
              <div className="space-y-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">SELECTED EVENT</p>
                  <h3 className="mt-1 font-display text-xl leading-tight text-slate-950">{selectedEvent.name}</h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {selectedEvent.venue} · {dateLabel(selectedEvent.dateTime)}
                  </p>
                </div>
                {user && (
                  <div className="rounded-lg border border-slate-200 bg-[#F3F4F8] p-3">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">ATTENDEE</p>
                    <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <UserRound aria-hidden="true" className="size-3.5 text-[#B83B2A]" />
                      {user.name}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                      <Mail aria-hidden="true" className="size-3.5 text-[#B83B2A]" />
                      {user.email}
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-between rounded-lg bg-[#F3F4F8] p-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Tickets</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">Up to {selectedEvent.seatsAvailable} available</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Remove one ticket"
                      disabled={tickets <= 1}
                      onClick={() => onTicketChange(tickets - 1)}
                      className="grid size-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 disabled:opacity-40"
                    >
                      <Minus aria-hidden="true" className="size-3.5" />
                    </button>
                    <span aria-live="polite" className="w-5 text-center text-sm font-bold text-slate-950">{tickets}</span>
                    <button
                      type="button"
                      aria-label="Add one ticket"
                      disabled={tickets >= selectedEvent.seatsAvailable}
                      onClick={() => onTicketChange(tickets + 1)}
                      className="grid size-8 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 disabled:opacity-40"
                    >
                      <Plus aria-hidden="true" className="size-3.5" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2 border-t border-dashed border-slate-200 pt-4">
                  <div className="flex justify-between gap-3 text-xs text-slate-600">
                    <span>Base Ticket ({formatINR(selectedEvent.ticketPrice)} × {tickets})</span>
                    <span>{formatINR(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs text-slate-600">
                    <span>Convenience Fee</span>
                    <span>₹0.00 (Waived)</span>
                  </div>
                  <div className="flex items-end justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-semibold text-slate-700">Total Payable</span>
                    <span className="font-display text-3xl text-slate-950">{formatINR(totalPrice)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={selectedEvent.seatsAvailable === 0 || eventStarted}
                  onClick={() => setStep("payment")}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E05A47] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#C84B39] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  Proceed to Payment <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <button
                  type="button"
                  onClick={() => setStep("summary")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-slate-950"
                >
                  <ArrowLeft aria-hidden="true" className="size-3.5" />
                  Back
                </button>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-[#F3F4F8] p-3">
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[#B83B2A]">ORDER SUMMARY</p>
                    <p className="mt-1 truncate text-xs font-semibold text-slate-800">{selectedEvent.name}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">{tickets} ticket{tickets === 1 ? "" : "s"}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-900">
                    {formatINR(totalPrice)}
                  </span>
                </div>
              <fieldset className="space-y-3">
                <legend className="text-xs font-semibold text-slate-800">Payment Method</legend>
                <div role="radiogroup" aria-label="Payment Method" className="grid grid-cols-3 gap-2">
                  {PAYMENT_OPTIONS.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === id}
                      onClick={() => {
                        setPaymentMethod(id);
                        setPaymentError("");
                      }}
                      className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[11px] font-semibold transition ${
                        paymentMethod === id
                          ? "border-[#E05A47] bg-[#E05A47]/10 text-[#B83B2A]"
                          : "border-slate-200 bg-white text-slate-600 hover:border-[#E05A47]"
                      }`}
                    >
                      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                      {label}
                    </button>
                  ))}
                </div>
                {paymentMethod === "UPI" && (
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    UPI ID
                    <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] text-emerald-700">
                      Instant • ₹0 Fee
                    </span>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(event) => {
                        setUpiId(event.target.value);
                        setPaymentError("");
                      }}
                      placeholder="rishipatel092005@okaxis"
                      autoComplete="off"
                      className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal normal-case tracking-normal text-slate-900 outline-none focus:border-[#E05A47] focus:ring-2 focus:ring-[#E05A47]/15"
                    />
                  </label>
                )}
                {paymentMethod === "Card" && (
                  <div className="space-y-2 rounded-lg border border-slate-200 bg-[#F3F4F8] px-3 py-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800">Visa / RuPay</span>
                      <span className="font-mono font-semibold text-slate-800">•••• 4242</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-200/80 pt-2 text-[11px] text-slate-600">
                      <span>
                        Expiry <span className="font-mono font-semibold text-slate-800">08/29</span>
                      </span>
                      <span>
                        CVV <span className="font-mono font-semibold text-slate-800">•••</span>
                      </span>
                    </div>
                  </div>
                )}
                {paymentMethod === "NetBanking" && (
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Select bank
                    <select
                      value={bank}
                      onChange={(event) => {
                        setBank(event.target.value);
                        setPaymentError("");
                      }}
                      className="mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal normal-case tracking-normal text-slate-900 outline-none focus:border-[#E05A47]"
                    >
                      {BANK_OPTIONS.map((bankName) => (
                        <option key={bankName} value={bankName}>
                          {bankName}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {paymentError && <p role="alert" className="text-xs text-[#B83B2A]">{paymentError}</p>}
              </fieldset>
              <button
                type="button"
                onClick={confirmPayment}
                disabled={
                  submitting ||
                  selectedEvent.seatsAvailable === 0 ||
                  eventStarted ||
                  (paymentMethod === "UPI" && !upiId.trim())
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E05A47] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#C84B39] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
              >
                {submitting ? (
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                ) : (
                  <ArrowDownRight aria-hidden="true" className="size-4" />
                )}
                {user ? `Pay ${formatINR(totalPrice)} & Confirm Booking` : "Sign in to book"}
              </button>
              <p className="text-center text-[10px] leading-4 text-slate-500">
                Demo checkout · No payment is charged
              </p>
              </div>
            )
          ) : (
            <div className="py-7 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-slate-100 text-slate-400">
                <Ticket aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-3 font-display text-lg text-slate-900">Select an event</h3>
              <p className="mx-auto mt-1 max-w-48 text-xs leading-5 text-slate-600">
                Ticket quantity, payment options, and total will appear here.
              </p>
              <ChevronDown aria-hidden="true" className="mx-auto mt-4 size-4 text-[#E05A47]" />
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-[11px] leading-5 text-slate-600">
        <CalendarDays aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#B83B2A]" />
        Confirmed bookings can be cancelled before the event starts.
      </div>
    </aside>
  );
}
