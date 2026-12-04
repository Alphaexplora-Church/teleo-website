// Member event registration API (TLB-02 to TLB-08 on the backend).
import {
  parseCancelResult,
  parseMyRegistrations,
  parseRegisterResult,
  parseRegistrationDetail,
  type CancelResult,
  type MyRegistration,
  type RegisterPayment,
  type RegisterResult,
  type RegistrationDetail,
} from './registrationTypes';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const REQUEST_TIMEOUT_MS = 20_000;

/** A failed request, with a message that is safe to show the member. */
export class RegistrationApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'RegistrationApiError';
    this.status = status;
  }
}

// The API's own messages for these are already written for members
// ("Event is now full", "Already registered for this event").
const MEMBER_SAFE_STATUSES = [400, 403, 404, 409];

const fallbackMessage = (status: number): string => {
  if (status === 401) return 'Your session has ended. Sign in again to continue.';
  if (status === 429) return 'Too many requests. Wait a moment and try again.';
  return 'Something went wrong on our side. Try again in a moment.';
};

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('access_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const request = async (path: string, init: RequestInit = {}): Promise<unknown> => {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: { ...authHeaders(), ...init.headers },
      signal: init.signal
        ? AbortSignal.any([init.signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)])
        : AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    // The caller gave up (left the page); nobody is waiting for a message.
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new RegistrationApiError(0, 'The server is taking too long. Try again in a moment.');
    }
    throw new RegistrationApiError(0, 'You seem to be offline. Check your connection and try again.');
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const apiMessage =
      typeof body === 'object' && body !== null && 'error' in body
        ? (body as { error?: { message?: unknown } }).error?.message
        : undefined;
    const message =
      MEMBER_SAFE_STATUSES.includes(response.status) && typeof apiMessage === 'string'
        ? apiMessage
        : fallbackMessage(response.status);
    throw new RegistrationApiError(response.status, message);
  }

  return typeof body === 'object' && body !== null && 'data' in body
    ? (body as { data: unknown }).data
    : null;
};

/** TLF-04: the member's registrations that aren't cancelled, soonest first. */
export const fetchMyRegistrations = async (signal?: AbortSignal): Promise<MyRegistration[]> =>
  parseMyRegistrations(await request('/api/me/registrations', { signal }));

/** TLF-03: one of the member's own registrations, with its receipt link. */
export const fetchRegistration = async (
  registrationId: string,
  signal?: AbortSignal,
): Promise<RegistrationDetail> =>
  parseRegistrationDetail(await request(`/api/registrations/${encodeURIComponent(registrationId)}`, { signal }));

/** TLF-01 / TLF-02: register for an event, free or paid. */
export const registerForEvent = async (eventId: string, payment: RegisterPayment): Promise<RegisterResult> => {
  const path = `/api/events/${encodeURIComponent(eventId)}/register`;

  if (payment.kind === 'receipt') {
    const form = new FormData();
    form.append('paymentMethod', 'manual_receipt');
    form.append('receiptImage', payment.receipt);
    return parseRegisterResult(await request(path, { method: 'POST', body: form }));
  }

  const body = payment.kind === 'pay_at_door' ? { paymentMethod: 'pay_at_door' } : {};
  return parseRegisterResult(
    await request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
};

/** TLF-02: send a new receipt after a rejection, or instead of paying at the door. */
export const resubmitReceipt = async (registrationId: string, receipt: File): Promise<RegistrationDetail> => {
  const form = new FormData();
  form.append('receiptImage', receipt);
  return parseRegistrationDetail(
    await request(`/api/registrations/${encodeURIComponent(registrationId)}/receipt`, { method: 'PATCH', body: form }),
  );
};

/** TLF-04: the member cancels their own registration. */
export const cancelRegistration = async (registrationId: string): Promise<CancelResult> =>
  parseCancelResult(
    await request(`/api/registrations/${encodeURIComponent(registrationId)}/cancel`, { method: 'PATCH' }),
  );
