// TLF-01: which register control an event shows, from the event and the
// member's registration for it.
import type { EventRegistrationInfo } from '../../home/models/homeTypes';
import { formatMoney, hasEventEnded, type MyRegistration } from './registrationTypes';

export type RegistrationCta =
  /** The member's registrations are still loading. */
  | { kind: 'loading' }
  | { kind: 'register'; label: string }
  | { kind: 'full' }
  | { kind: 'closed' }
  | { kind: 'registered'; registration: MyRegistration };

export const feeLabel = (info: EventRegistrationInfo): string =>
  info.isPaid ? formatMoney(info.feeAmount, info.currency) : 'Free';

export const toRegistrationCta = (
  info: EventRegistrationInfo,
  registration: MyRegistration | undefined,
  isLoadingRegistrations: boolean,
): RegistrationCta => {
  // An existing registration wins over "full": the member holds one of the seats.
  if (registration) return { kind: 'registered', registration };
  if (isLoadingRegistrations) return { kind: 'loading' };
  if (info.endDate && hasEventEnded(info.endDate)) return { kind: 'closed' };
  if (info.isFull) return { kind: 'full' };
  return { kind: 'register', label: info.isPaid ? `Register · ${feeLabel(info)}` : 'Register' };
};

/** "100 slots"; the feed has no count of seats taken yet, only the limit. */
export const slotsLabel = (info: EventRegistrationInfo): string | null => {
  if (info.isFull) return 'Full';
  if (info.capacityLimit === null) return null;
  return `${info.capacityLimit} ${info.capacityLimit === 1 ? 'slot' : 'slots'}`;
};
