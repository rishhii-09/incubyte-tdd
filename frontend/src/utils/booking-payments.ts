export type PaymentMethod = "UPI" | "Card" | "NetBanking";

export interface BookingPaymentDetails {
  bookingId: string;
  paymentMethod: PaymentMethod;
}

const STORAGE_KEY = "eventdesk_booking_payments";

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return value === "UPI" || value === "Card" || value === "NetBanking";
}

function isBookingPaymentDetails(value: unknown): value is BookingPaymentDetails {
  return (
    typeof value === "object" &&
    value !== null &&
    "bookingId" in value &&
    typeof value.bookingId === "string" &&
    value.bookingId.length > 0 &&
    "paymentMethod" in value &&
    isPaymentMethod(value.paymentMethod)
  );
}

export function getBookingPaymentDetails(): BookingPaymentDetails[] {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    return [];
  }

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isBookingPaymentDetails)) {
    throw new Error("Saved booking payment details are invalid.");
  }
  return parsed;
}

export function saveBookingPaymentDetails(
  details: BookingPaymentDetails
): void {
  const existing = getBookingPaymentDetails().filter(
    ({ bookingId }) => bookingId !== details.bookingId
  );
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([...existing, details])
  );
}
