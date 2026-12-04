// The wireframe's "Register" strip under an event's image in the feed: the
// event title and its register control (TLF-01).
import React from 'react';
import type { EventRegistrationInfo } from '../../home/models/homeTypes';
import { slotsLabel, toRegistrationCta } from '../models/registrationCta';
import type { MyRegistration } from '../models/registrationTypes';
import RegistrationStatusBadge from './RegistrationStatusBadge';

interface FeedRegisterBarProps {
  title: string;
  info: EventRegistrationInfo;
  registration: MyRegistration | undefined;
  isLoadingRegistrations: boolean;
  /** Opens the event with the register sheet. */
  onRegister: () => void;
  /** Opens the event (to see its registration). */
  onOpen: () => void;
}

const FeedRegisterBar: React.FC<FeedRegisterBarProps> = ({
  title,
  info,
  registration,
  isLoadingRegistrations,
  onRegister,
  onOpen,
}) => {
  const cta = toRegistrationCta(info, registration, isLoadingRegistrations);
  const slots = slotsLabel(info);

  return (
    <div className="mt-2 flex items-center gap-3 rounded-lg border border-[#ECEFF2] bg-[#F9FAFB] py-1.5 pl-3 pr-1.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-semibold text-[#111]">{title}</p>
        {slots && <p className="text-[10px] text-[#626B73]">{slots}</p>}
      </div>

      {cta.kind === 'loading' && <span className="h-9 w-22 animate-pulse rounded-full bg-[#E5E8EB]" aria-hidden="true" />}

      {cta.kind === 'register' && (
        <button
          type="button"
          onClick={onRegister}
          aria-label={`Register for ${title}`}
          className="min-h-11 shrink-0 rounded-full bg-[#001739] px-4 text-[12px] font-bold text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF] focus-visible:ring-offset-2"
        >
          Register
        </button>
      )}

      {cta.kind === 'full' && (
        <span className="shrink-0 rounded-full bg-[#E5E8EB] px-3 py-2 text-[11px] font-bold text-[#4B5563]">Event full</span>
      )}

      {cta.kind === 'closed' && (
        <span className="shrink-0 rounded-full bg-[#E5E8EB] px-3 py-2 text-[11px] font-bold text-[#4B5563]">Closed</span>
      )}

      {cta.kind === 'registered' && (
        <button
          type="button"
          onClick={onOpen}
          aria-label={`${title}: see your registration`}
          className="flex min-h-11 shrink-0 items-center rounded-full px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF]"
        >
          <RegistrationStatusBadge state={cta.registration.state} />
        </button>
      )}
    </div>
  );
};

export default FeedRegisterBar;
