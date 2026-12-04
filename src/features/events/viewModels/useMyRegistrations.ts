// The member's registrations (GET /api/me/registrations), shared by the home
// feed (to show each event's register state) and My Registered Events.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchMyRegistrations } from '../models/registrationApi';
import type { MyRegistration } from '../models/registrationTypes';
import { toErrorMessage } from './errorMessage';

export type MyRegistrationsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  /** isRefreshing: a reload is running; the list on screen is the last one. */
  | { status: 'success'; registrations: MyRegistration[]; isRefreshing: boolean };

export interface UseMyRegistrationsResult {
  state: MyRegistrationsState;
  byEventId: ReadonlyMap<string, MyRegistration>;
  reload: () => void;
}

export const useMyRegistrations = (): UseMyRegistrationsResult => {
  const [state, setState] = useState<MyRegistrationsState>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) =>
      previous.status === 'success' ? { ...previous, isRefreshing: true } : { status: 'loading' },
    );

    fetchMyRegistrations(controller.signal)
      .then((registrations) => setState({ status: 'success', registrations, isRefreshing: false }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', message: toErrorMessage(error, 'We couldn’t load your registrations.') });
      });

    return () => controller.abort();
  }, [reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  const byEventId = useMemo(
    () =>
      new Map(
        state.status === 'success'
          ? state.registrations.map((registration) => [registration.event.id, registration])
          : [],
      ),
    [state],
  );

  return { state, byEventId, reload };
};
