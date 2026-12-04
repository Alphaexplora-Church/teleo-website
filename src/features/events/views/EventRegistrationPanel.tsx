// TLF-01: the register control at the bottom of an event post, in each of its
// states, with the register sheet (TLF-02) it opens.
import React from 'react';
import type { FeedPostModel, EventRegistrationInfo } from '../../home/models/homeTypes';
import { feeLabel } from '../models/registrationCta';
import type { MyRegistration, RegistrationState } from '../models/registrationTypes';
import { useEventRegistrationViewModel } from '../viewModels/useEventRegistrationViewModel';
import RegisterSheet from './RegisterSheet';
import RegistrationStatusBadge from './RegistrationStatusBadge';

interface EventRegistrationPanelProps {
  post: FeedPostModel;
  info: EventRegistrationInfo;
  registration: MyRegistration | undefined;
  isLoadingRegistrations: boolean;
  onRegistrationsChanged: () => void;
  startOpen?: boolean;
}

const PRIMARY_BUTTON =
  'flex h-12 w-full items-center justify-center rounded-full bg-[#001739] text-[14px] font-bold text-white shadow-[0_4px_12px_rgba(0,23,57,0.22)] transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF] focus-visible:ring-offset-2';
const SECONDARY_BUTTON =
  'flex h-11 w-full items-center justify-center rounded-full border border-[#001739] text-[14px] font-semibold text-[#001739] hover:bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF]';
const DISABLED_BUTTON =
  'flex h-12 w-full cursor-not-allowed items-center justify-center rounded-full bg-[#E5E8EB] text-[14px] font-bold text-[#626B73]';

const REGISTERED_MESSAGE: Record<RegistrationState, string> = {
  confirmed: 'You’re registered. See you there!',
  awaiting_review: 'Your receipt is with your church for review.',
  receipt_rejected: 'Your church returned your receipt. Send a new one to keep your seat.',
  pay_at_door: 'Your seat is held. Pay at the door to confirm it.',
};

const EventRegistrationPanel: React.FC<EventRegistrationPanelProps> = ({
  post,
  info,
  registration,
  isLoadingRegistrations,
  onRegistrationsChanged,
  startOpen,
}) => {
  const vm = useEventRegistrationViewModel({
    title: post.title,
    info,
    registration,
    isLoadingRegistrations,
    onChanged: onRegistrationsChanged,
    startOpen,
  });
  const { cta } = vm;

  return (
    <section className="mt-7" aria-label="Registration">
      {cta.kind === 'loading' && <div className="h-12 w-full animate-pulse rounded-full bg-[#E5E8EB]" aria-hidden="true" />}

      {cta.kind === 'register' && (
        <button type="button" onClick={vm.handlePrimaryAction} className={PRIMARY_BUTTON}>
          {cta.label}
        </button>
      )}

      {cta.kind === 'full' && (
        <>
          <button type="button" disabled className={DISABLED_BUTTON}>Event full</button>
          <p className="mt-2 text-center text-[12px] text-[#626B73]">All slots are taken.</p>
        </>
      )}

      {cta.kind === 'closed' && (
        <button type="button" disabled className={DISABLED_BUTTON}>Registration closed</button>
      )}

      {cta.kind === 'registered' && (
        <div className="rounded-2xl border border-[#ECEFF2] bg-[#F9FAFB] p-4">
          <RegistrationStatusBadge state={cta.registration.state === 'cancelled' ? 'cancelled' : cta.registration.state} />
          {cta.registration.state !== 'cancelled' && (
            <p className="mt-2 text-[13px] leading-5 text-[#374151]">{REGISTERED_MESSAGE[cta.registration.state]}</p>
          )}
          <div className="mt-3 grid gap-2">
            {cta.registration.state === 'receipt_rejected' && (
              <button type="button" onClick={vm.handlePrimaryAction} className={PRIMARY_BUTTON}>
                Send new receipt
              </button>
            )}
            <button type="button" onClick={vm.viewRegistration} className={SECONDARY_BUTTON}>
              View registration
            </button>
          </div>
        </div>
      )}

      <RegisterSheet
        open={vm.isSheetOpen}
        mode={vm.sheetMode}
        event={{
          title: post.title,
          when: [post.date, post.time].filter(Boolean).join(' · ') || undefined,
          location: post.location,
          isPaid: info.isPaid,
          fee: feeLabel(info),
          paymentInstructions: info.paymentInstructions,
        }}
        adminNote={registration?.adminNotes}
        isSubmitting={vm.isSubmitting}
        error={vm.submitError}
        onRegister={vm.submitRegistration}
        onResubmit={vm.submitReceipt}
        onClose={vm.closeSheet}
      />
    </section>
  );
};

export default EventRegistrationPanel;
