import { useEffect, useState } from 'react';
import { fetchMemberJourneys, type MemberJourneyProgress } from '../../content/models/contentApi';

export type ContinueJourneyState =
  | { status: 'loading' }
  | { status: 'empty' }
  | { status: 'ready'; journey: MemberJourneyProgress };

/**
 * The Home "Continue Reading" tile: the member's most recently active
 * in-progress Journey. The API already orders by last activity, so the first
 * row is the one to resume. A failure falls back to the empty state, which
 * still links to the Journeys tab, rather than blanking the Home screen.
 */
export const useContinueJourneyViewModel = (): ContinueJourneyState => {
  const [state, setState] = useState<ContinueJourneyState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;

    fetchMemberJourneys('in_progress')
      .then((rows) => {
        if (cancelled) return;
        const [latest] = rows;
        setState(latest ? { status: 'ready', journey: latest } : { status: 'empty' });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'empty' });
      });

    return () => { cancelled = true; };
  }, []);

  return state;
};
