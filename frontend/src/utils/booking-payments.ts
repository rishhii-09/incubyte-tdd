export type PaymentMethod = "UPI" | "Card" | "NetBanking";

interface LegacyBookingPaymentDetails {
  bookingId: string;
  paymentMethod: PaymentMethod;
}

const STORAGE_KEY = "eventdesk_payment_methods";
const LEGACY_STORAGE_KEY = "eventdesk_booking_payments";

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return value === "UPI" || value === "Card" || value === "NetBanking";
}

function isLegacyBookingPaymentDetails(
  value: unknown
): value is LegacyBookingPaymentDetails {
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

function parsePaymentMethodMap(value: unknown): Record<string, string> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    !Object.entries(value).every(
      ([bookingId, label]) =>
        bookingId.length > 0 && typeof label === "string" && label.length > 0
    )
  ) {
    throw new Error("Saved booking payment methods are invalid.");
  }
  return Object.fromEntries(Object.entries(value));
}

function readLegacyPaymentMethods(): Record<string, string> {
  const stored = window.localStorage.getItem(LEGACY_STORAGE_KEY);
  if (stored === null) {
    return {};
  }

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isLegacyBookingPaymentDetails)) {
    throw new Error("Saved booking payment details are invalid.");
  }
  return Object.fromEntries(
    parsed.map(({ bookingId, paymentMethod }) => [
      bookingId,
      paymentMethod === "Card" ? "Card •••• 4242" : paymentMethod
    ])
  );
}

export function getBookingPaymentMethods(): Record<string, string> {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    return readLegacyPaymentMethods();
  }

  return parsePaymentMethodMap(JSON.parse(stored));
}

export function saveBookingPaymentMethod(
  bookingId: string,
  paymentLabel: string
): void {
  if (!bookingId || !paymentLabel.trim()) {
    throw new Error("A booking ID and payment method are required.");
  }
  const existing = getBookingPaymentMethods();
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...existing, [bookingId]: paymentLabel })
  );
}
