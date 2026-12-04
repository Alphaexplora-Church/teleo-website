// Routes of My Registered Events, and the one-time message a registration
// page shows when the member lands on it from the register flow.

export const MY_EVENTS_PATH = '/my-events';

export const registrationPath = (registrationId: string): string =>
  `${MY_EVENTS_PATH}/${encodeURIComponent(registrationId)}`;

export interface RegistrationRouteState {
  notice?: string;
}

/** Router state is whatever was pushed (or restored from history); check it. */
export const readRouteNotice = (state: unknown): string | null => {
  if (typeof state !== 'object' || state === null || !('notice' in state)) return null;
  const { notice } = state as { notice: unknown };
  return typeof notice === 'string' && notice ? notice : null;
};
