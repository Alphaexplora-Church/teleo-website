// TLF-04: My Registered Events.
import React from 'react';
import { formatEventWhen, type MyRegistration } from '../models/registrationTypes';
import { useMyRegisteredEventsViewModel } from '../viewModels/useMyRegisteredEventsViewModel';
import CancelRegistrationDialog from './CancelRegistrationDialog';
import NoticeBanner from './NoticeBanner';
import RegistrationStatusBadge from './RegistrationStatusBadge';

const isPaidRegistration = (registration: MyRegistration) =>
  registration.paymentStatus !== null && registration.paymentStatus !== 'free';

const badgeStateOf = (registration: MyRegistration, isPast: boolean) => {
  if (registration.event.status === 'cancelled') return 'event_cancelled' as const;
  if (isPast) return 'ended' as const;
  return registration.state;
};

const MyRegisteredEventsView: React.FC = () => {
  const vm = useMyRegisteredEventsViewModel();
  const { state } = vm;

  return (
    <div className="w-full px-5 pt-5 pb-10 text-[#111]">
      <NoticeBanner notice={vm.notice} onDismiss={vm.dismissNotice} />

      {state.status === 'loading' && (
        <>
          <p className="sr-only" role="status">Loading your registrations…</p>
          <ListSkeleton />
        </>
      )}

      {state.status === 'error' && (
        <div role="alert" className="rounded-2xl bg-[#FFF1F1] px-4 py-5 text-center">
          <p className="text-[14px] font-semibold text-[#A11]">{state.message}</p>
          <button
            type="button"
            onClick={vm.reload}
            className="mt-3 min-h-11 rounded-full bg-[#001739] px-6 text-[14px] font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF] focus-visible:ring-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {state.status === 'success' && state.registrations.length === 0 && (
        <section className="flex flex-col items-center px-4 py-12 text-center" aria-labelledby="no-events-title">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF2FF] text-[#1D4ED8]" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </svg>
          </div>
          <h2 id="no-events-title" className="mt-4 text-[18px] font-bold text-[#001739]">No registered events yet</h2>
          <p className="mt-1 max-w-70 text-[14px] leading-5 text-[#626B73]">
            Events you register for show up here, with their status.
          </p>
          <button
            type="button"
            onClick={vm.browseEvents}
            className="mt-5 min-h-11 rounded-full bg-[#001739] px-6 text-[14px] font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF] focus-visible:ring-offset-2"
          >
            Browse events
          </button>
        </section>
      )}

      {state.status === 'success' && state.registrations.length > 0 && (
        <div className={state.isRefreshing ? 'opacity-60 transition-opacity' : undefined} aria-busy={state.isRefreshing}>
          {vm.upcoming.length > 0 && (
            <RegistrationGroup
              title="Upcoming"
              registrations={vm.upcoming}
              isPast={false}
              onOpen={vm.openRegistration}
              onCancel={vm.requestCancel}
            />
          )}
          {vm.past.length > 0 && (
            <RegistrationGroup
              title="Past"
              registrations={vm.past}
              isPast
              onOpen={vm.openRegistration}
              onCancel={vm.requestCancel}
            />
          )}
        </div>
      )}

      <CancelRegistrationDialog
        open={vm.cancelTarget !== null}
        eventTitle={vm.cancelTarget?.event.title ?? ''}
        isPaid={vm.cancelTarget ? isPaidRegistration(vm.cancelTarget) : false}
        isCancelling={vm.isCancelling}
        error={vm.cancelError}
        onConfirm={vm.confirmCancel}
        onClose={vm.closeCancel}
      />
    </div>
  );
};

interface RegistrationGroupProps {
  title: string;
  registrations: MyRegistration[];
  isPast: boolean;
  onOpen: (registration: MyRegistration) => void;
  onCancel: (registration: MyRegistration) => void;
}

const RegistrationGroup: React.FC<RegistrationGroupProps> = ({ title, registrations, isPast, onOpen, onCancel }) => (
  <section className="mb-6" aria-labelledby={`group-${title}`}>
    <h2 id={`group-${title}`} className="mb-3 text-[13px] font-bold uppercase tracking-wide text-[#626B73]">
      {title}
    </h2>
    <ul className="grid gap-3">
      {registrations.map((registration) => (
        <li key={registration.registrationId}>
          <RegistrationCard
            registration={registration}
            isPast={isPast}
            onOpen={() => onOpen(registration)}
            onCancel={() => onCancel(registration)}
          />
        </li>
      ))}
    </ul>
  </section>
);

interface RegistrationCardProps {
  registration: MyRegistration;
  isPast: boolean;
  onOpen: () => void;
  onCancel: () => void;
}

const RegistrationCard: React.FC<RegistrationCardProps> = ({ registration, isPast, onOpen, onCancel }) => {
  const { event } = registration;
  const canCancel = !isPast && event.status !== 'cancelled';

  return (
    <article className="rounded-2xl border border-[#ECEFF2] bg-white shadow-[0_1px_6px_rgba(27,50,82,0.06)]">
      <button
        type="button"
        onClick={onOpen}
        className="block w-full rounded-t-2xl px-4 pt-4 pb-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3399FF]"
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="min-w-0 text-[15px] font-bold leading-5 [overflow-wrap:anywhere]">{event.title}</h3>
          <RegistrationStatusBadge state={badgeStateOf(registration, isPast)} />
        </div>
        <p className="mt-1.5 text-[12px] text-[#4F4F4F]">{formatEventWhen(event.startDate, event.endDate)}</p>
        {event.location && <p className="mt-0.5 text-[12px] text-[#4F4F4F] [overflow-wrap:anywhere]">{event.location}</p>}
        {registration.state === 'receipt_rejected' && !isPast && (
          <p className="mt-2 text-[12px] font-semibold text-[#8A2C0D]">Your church returned your receipt. Open to send a new one.</p>
        )}
      </button>
      <div className="flex items-center justify-between border-t border-[#ECEFF2] px-2 py-1">
        <button
          type="button"
          onClick={onOpen}
          className="min-h-11 rounded-full px-3 text-[13px] font-semibold text-[#001739] hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF]"
        >
          View details
        </button>
        {canCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label={`Cancel registration for ${event.title}`}
            className="min-h-11 rounded-full px-3 text-[13px] font-semibold text-[#B42318] hover:bg-[#FFF1F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B42318]"
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
};

const ListSkeleton: React.FC = () => (
  <div className="grid gap-3" aria-hidden="true">
    {[0, 1, 2].map((key) => (
      <div key={key} className="rounded-2xl border border-[#ECEFF2] p-4">
        <div className="flex justify-between gap-3">
          <div className="h-4 w-2/3 animate-pulse rounded bg-[#E5E8EB]" />
          <div className="h-5 w-20 animate-pulse rounded-full bg-[#E5E8EB]" />
        </div>
        <div className="mt-3 h-3 w-1/2 animate-pulse rounded bg-[#F1F2F4]" />
        <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-[#F1F2F4]" />
        <div className="mt-4 h-8 w-full animate-pulse rounded bg-[#F1F2F4]" />
      </div>
    ))}
  </div>
);

export default MyRegisteredEventsView;
