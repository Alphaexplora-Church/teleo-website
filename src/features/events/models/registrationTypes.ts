// Event registration (TLF-01 to TLF-04): API contracts, the member-facing
// states and the parsers that check each response before the app uses it.

/** Raw registration status in events_announcements.event_registrations. */
export type RegistrationStatus = 'confirmed' | 'pending_payment' | 'cancelled';
export type PaymentMethod = 'manual_receipt' | 'pay_at_door';
export type PaymentStatus = 'free' | 'pending' | 'paid';

/**
 * What the member sees for a registration that isn't cancelled:
 * - confirmed: free, or paid and approved;
 * - awaiting_review: receipt sent, the church hasn't checked it yet;
 * - receipt_rejected: the church sent the receipt back with a note;
 * - pay_at_door: seat held, payment on the day.
 */
export type RegistrationState =
  | 'confirmed'
  | 'awaiting_review'
  | 'receipt_rejected'
  | 'pay_at_door';

export interface RegistrationEventSummary {
  id: string;
  title: string;
  location: string | null;
  startDate: string;
  endDate: string;
  /** Only on GET /api/me/registrations: 'active', 'completed', 'cancelled'… */
  status?: string;
  isPaid?: boolean;
  feeAmount?: number;
  currency?: string;
}

/** One row of GET /api/me/registrations. */
export interface MyRegistration {
  registrationId: string;
  status: RegistrationStatus;
  state: RegistrationState | 'cancelled';
  paymentStatus: PaymentStatus | null;
  paymentMethod: PaymentMethod | null;
  adminNotes: string | null;
  registeredAt: string;
  event: RegistrationEventSummary;
}

/** GET /api/registrations/:id: the list row plus the payment details. */
export interface RegistrationDetail extends MyRegistration {
  amountPaid: number;
  /** Short-lived signed link to the receipt; null when there is none. */
  receiptUrl: string | null;
}

/** POST /api/events/:eventId/register */
export interface RegisterResult {
  registrationId: string;
  status: RegistrationStatus;
}

/** PATCH /api/registrations/:id/cancel */
export interface CancelResult {
  registrationId: string;
  refundRequired: boolean;
}

/** How a paid event is paid when registering. */
export type RegisterPayment =
  | { kind: 'free' }
  | { kind: 'receipt'; receipt: File }
  | { kind: 'pay_at_door' };

export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
export const RECEIPT_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/** The same limits the API enforces, checked first so the member hears sooner. */
export const validateReceiptFile = (file: File | null): string | null => {
  if (!file) return 'Choose a photo or screenshot of your receipt.';
  if (!RECEIPT_MIME_TYPES.includes(file.type)) return 'Use a JPG, PNG, WEBP or GIF image.';
  if (file.size > RECEIPT_MAX_BYTES) return 'The image is over 5 MB. Choose a smaller one.';
  return null;
};

/**
 * The API marks a rejected receipt only with the admin's note (it clears the
 * note when a new receipt comes in), so a pending registration with a note is
 * a rejected one.
 */
export const toRegistrationState = (
  status: RegistrationStatus,
  paymentMethod: PaymentMethod | null,
  adminNotes: string | null,
): RegistrationState | 'cancelled' => {
  switch (status) {
    case 'confirmed':
      return 'confirmed';
    case 'cancelled':
      return 'cancelled';
    case 'pending_payment':
      if (adminNotes) return 'receipt_rejected';
      return paymentMethod === 'pay_at_door' ? 'pay_at_door' : 'awaiting_review';
    default: {
      const exhaustive: never = status;
      return exhaustive;
    }
  }
};

// ── Parsing ────────────────────────────────────────────────────────────────

export class InvalidResponseError extends Error {
  constructor(what: string) {
    super(`The server sent an unexpected ${what}.`);
    this.name = 'InvalidResponseError';
  }
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const requireString = (row: Json, key: string, what: string): string => {
  const value = row[key];
  if (typeof value !== 'string' || !value) throw new InvalidResponseError(what);
  return value;
};

const optionalString = (row: Json, key: string): string | null => {
  const value = row[key];
  return typeof value === 'string' && value.trim() ? value : null;
};

// Postgres numerics arrive as strings ("500.00").
const optionalNumber = (row: Json, key: string): number | undefined => {
  const value = Number(row[key]);
  return row[key] === null || row[key] === undefined || Number.isNaN(value) ? undefined : value;
};

const REGISTRATION_STATUSES: readonly RegistrationStatus[] = ['confirmed', 'pending_payment', 'cancelled'];
const PAYMENT_METHODS: readonly PaymentMethod[] = ['manual_receipt', 'pay_at_door'];
const PAYMENT_STATUSES: readonly PaymentStatus[] = ['free', 'pending', 'paid'];

const oneOf = <T extends string>(allowed: readonly T[], value: unknown): T | null =>
  allowed.find((item) => item === value) ?? null;

const parseStatus = (row: Json, what: string): RegistrationStatus => {
  const status = oneOf(REGISTRATION_STATUSES, row.status);
  if (!status) throw new InvalidResponseError(what);
  return status;
};

const parseEvent = (value: unknown, what: string): RegistrationEventSummary => {
  if (!isObject(value)) throw new InvalidResponseError(what);
  return {
    id: requireString(value, 'id', what),
    title: requireString(value, 'title', what),
    location: optionalString(value, 'location'),
    startDate: requireString(value, 'startDate', what),
    endDate: requireString(value, 'endDate', what),
    status: optionalString(value, 'status') ?? undefined,
    isPaid: typeof value.isPaid === 'boolean' ? value.isPaid : undefined,
    feeAmount: optionalNumber(value, 'feeAmount'),
    currency: optionalString(value, 'currency') ?? undefined,
  };
};

const parseRegistration = (value: unknown, what: string): MyRegistration => {
  if (!isObject(value)) throw new InvalidResponseError(what);
  const status = parseStatus(value, what);
  const paymentMethod = oneOf(PAYMENT_METHODS, value.paymentMethod);
  const adminNotes = optionalString(value, 'adminNotes');
  return {
    registrationId: requireString(value, 'registrationId', what),
    status,
    state: toRegistrationState(status, paymentMethod, adminNotes),
    paymentStatus: oneOf(PAYMENT_STATUSES, value.paymentStatus),
    paymentMethod,
    adminNotes,
    registeredAt: requireString(value, 'registeredAt', what),
    event: parseEvent(value.event, what),
  };
};

export const parseMyRegistrations = (data: unknown): MyRegistration[] => {
  if (!Array.isArray(data)) throw new InvalidResponseError('list of registrations');
  return data.map((row) => parseRegistration(row, 'registration'));
};

export const parseRegistrationDetail = (data: unknown): RegistrationDetail => {
  const registration = parseRegistration(data, 'registration');
  const row = data as Json;
  return {
    ...registration,
    amountPaid: optionalNumber(row, 'amountPaid') ?? 0,
    receiptUrl: optionalString(row, 'receiptUrl'),
  };
};

export const parseRegisterResult = (data: unknown): RegisterResult => {
  if (!isObject(data)) throw new InvalidResponseError('registration result');
  return {
    registrationId: requireString(data, 'registrationId', 'registration result'),
    status: parseStatus(data, 'registration result'),
  };
};

export const parseCancelResult = (data: unknown): CancelResult => {
  if (!isObject(data)) throw new InvalidResponseError('cancellation result');
  return {
    registrationId: requireString(data, 'registrationId', 'cancellation result'),
    refundRequired: data.refundRequired === true,
  };
};

// ── Display ────────────────────────────────────────────────────────────────

const parseDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** "Sat, Dec 20 · 9:00 AM – 12:00 PM" */
export const formatEventWhen = (startDate: string, endDate?: string): string => {
  const start = parseDate(startDate);
  if (!start) return 'Date to be announced';
  const day = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(start);
  const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
  const end = endDate ? parseDate(endDate) : null;
  const sameDay = end && end.toDateString() === start.toDateString();
  return sameDay
    ? `${day} · ${time.format(start)} – ${time.format(end)}`
    : `${day} · ${time.format(start)}`;
};

/** "Dec 4, 2026, 9:30 AM" */
export const formatDateTime = (value: string): string => {
  const date = parseDate(value);
  return date ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date) : '—';
};

export const formatMoney = (amount: number, currency = 'PHP'): string => {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    // An unknown currency code from the API.
    return `${currency} ${amount.toLocaleString()}`;
  }
};

export const hasEventEnded = (endDate: string, now = new Date()): boolean => {
  const end = parseDate(endDate);
  return end ? end.getTime() < now.getTime() : false;
};
