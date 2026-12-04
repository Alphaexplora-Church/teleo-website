// TLF-03: the member's registration and receipt.
import React from 'react';
import { formatDateTime, formatEventWhen, formatMoney, type RegistrationDetail, type RegistrationState } from '../models/registrationTypes';
import { useRegistrationDetailViewModel } from '../viewModels/useRegistrationDetailViewModel';
import CancelRegistrationDialog from './CancelRegistrationDialog';
import NoticeBanner from './NoticeBanner';
import RegisterSheet from './RegisterSheet';
import RegistrationStatusBadge from './RegistrationStatusBadge';

interface RegistrationDetailViewProps {
  registrationId: string;
}

const STATUS_COPY: Record<RegistrationState, { title: string; body: string }> = {
  confirmed: { title: 'You’re registered', body: 'Your seat is confirmed. Show this page if you’re asked at the door.' },
  awaiting_review: {
    title: 'Waiting for your church',
    body: 'Your receipt was sent. This changes to Registered once your church approves it.',
  },
  receipt_rejected: { title: 'Receipt returned', body: 'Send a new receipt to keep your seat.' },
  pay_at_door: { title: 'Seat held', body: 'Pay at the door when you arrive. Already paid? Upload your receipt instead.' },
};

const METHOD_LABEL = { manual_receipt: 'Receipt upload', pay_at_door: 'Pay at the door' } as const;
const PAYMENT_STATUS_LABEL = { free: 'Free', pending: 'Not yet confirmed', paid: 'Paid' } as const;

const PRIMARY_BUTTON =
  'flex h-12 w-full items-center justify-center rounded-full bg-[#001739] text-[14px] font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF] focus-visible:ring-offset-2';

// The receipt link comes from the API; only web links go into src/href.
const safeWebUrl = (value: string | null): string | null => {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
};

const RegistrationDetailView: React.FC<RegistrationDetailViewProps> = ({ registrationId }) => {
  const vm = useRegistrationDetailViewModel(registrationId);
  const { state } = vm;

  return (
    <div className="w-full px-5 pt-5 pb-10 text-[#111]">
      <NoticeBanner notice={vm.notice} onDismiss={vm.dismissNotice} />

      {state.status === 'loading' && (
        <>
          <p className="sr-only" role="status">Loading your registration…</p>
          <DetailSkeleton />
        </>
      )}

      {state.status === 'error' && (
        <div role="alert" className="rounded-2xl bg-[#FFF1F1] px-4 py-5 text-center">
          <p className="text-[14px] font-semibold text-[#A11]">{state.message}</p>
          {state.canRetry && (
            <button
              type="button"
              onClick={vm.retry}
              className="mt-3 min-h-11 rounded-full bg-[#001739] px-6 text-[14px] font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF] focus-visible:ring-offset-2"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {state.status === 'success' && (
        <RegistrationContent
          registration={state.registration}
          fee={vm.fee}
          isOver={vm.isOver}
          canSendReceipt={vm.canSendReceipt}
          canCancel={vm.canCancel}
          onSendReceipt={vm.openReceiptSheet}
          onCancel={vm.openCancel}
        />
      )}

      {state.status === 'success' && (
        <>
          <RegisterSheet
            open={vm.isReceiptSheetOpen}
            mode="resubmit"
            event={{
              title: state.registration.event.title,
              when: formatEventWhen(state.registration.event.startDate, state.registration.event.endDate),
              location: state.registration.event.location ?? undefined,
              isPaid: true,
              fee: vm.fee,
            }}
            adminNote={state.registration.adminNotes}
            isSubmitting={vm.isSendingReceipt}
            error={vm.receiptError}
            onRegister={() => undefined}
            onResubmit={vm.sendReceipt}
            onClose={vm.closeReceiptSheet}
          />
          <CancelRegistrationDialog
            open={vm.isCancelOpen}
            eventTitle={state.registration.event.title}
            isPaid={state.registration.event.isPaid === true}
            isCancelling={vm.isCancelling}
            error={vm.cancelError}
            onConfirm={vm.confirmCancel}
            onClose={vm.closeCancel}
          />
        </>
      )}
    </div>
  );
};

interface RegistrationContentProps {
  registration: RegistrationDetail;
  fee: string;
  isOver: boolean;
  canSendReceipt: boolean;
  canCancel: boolean;
  onSendReceipt: () => void;
  onCancel: () => void;
}

const RegistrationContent: React.FC<RegistrationContentProps> = ({
  registration,
  fee,
  isOver,
  canSendReceipt,
  canCancel,
  onSendReceipt,
  onCancel,
}) => {
  const { event } = registration;
  const receiptUrl = safeWebUrl(registration.receiptUrl);
  const copy = registration.state === 'cancelled' ? null : STATUS_COPY[registration.state];
  const badgeState = isOver && registration.state === 'confirmed' ? 'ended' : registration.state;

  return (
    <>
      <section className="rounded-2xl bg-[#F4F6F8] p-4" aria-labelledby="registration-status-title">
        <RegistrationStatusBadge state={badgeState} />
        {copy && (
          <>
            <h2 id="registration-status-title" className="mt-2 text-[18px] font-bold text-[#001739]">{copy.title}</h2>
            <p className="mt-1 text-[13px] leading-5 text-[#374151]">{copy.body}</p>
          </>
        )}
        {registration.state === 'receipt_rejected' && registration.adminNotes && (
          <div className="mt-3 rounded-xl border border-[#F2C94C] bg-[#FFF8E1] px-3 py-2.5">
            <p className="text-[12px] font-bold text-[#7A5600]">Note from your church</p>
            <p className="mt-1 whitespace-pre-line text-[13px] leading-5 text-[#4F3B00] [overflow-wrap:anywhere]">
              {registration.adminNotes}
            </p>
          </div>
        )}
        {canSendReceipt && (
          <button type="button" onClick={onSendReceipt} className={`${PRIMARY_BUTTON} mt-4`}>
            {registration.state === 'pay_at_door' ? 'Upload receipt instead' : 'Send new receipt'}
          </button>
        )}
      </section>

      <section className="mt-5" aria-labelledby="registration-event-title">
        <h2 id="registration-event-title" className="text-[17px] font-bold leading-6 [overflow-wrap:anywhere]">{event.title}</h2>
        <dl className="mt-3 grid gap-3 border-y border-[#ECEFF2] py-4 text-[13px]">
          <DetailRow term="When" value={formatEventWhen(event.startDate, event.endDate)} />
          {event.location && <DetailRow term="Where" value={event.location} />}
          <DetailRow term="Fee" value={fee} />
          {registration.paymentMethod && <DetailRow term="Payment" value={METHOD_LABEL[registration.paymentMethod]} />}
          {registration.paymentStatus && registration.paymentStatus !== 'free' && (
            <DetailRow
              term="Payment status"
              value={
                registration.paymentStatus === 'paid' && registration.amountPaid > 0
                  ? `Paid ${formatMoney(registration.amountPaid, event.currency)}`
                  : PAYMENT_STATUS_LABEL[registration.paymentStatus]
              }
            />
          )}
          <DetailRow
            term="Registered"
            value={formatDateTime(registration.registeredAt)}
          />
          <DetailRow term="Reference" value={registration.registrationId.slice(0, 8).toUpperCase()} />
        </dl>
      </section>

      {receiptUrl && (
        <section className="mt-5" aria-labelledby="receipt-title">
          <h2 id="receipt-title" className="text-[14px] font-bold">Your receipt</h2>
          <a
            href={receiptUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 block overflow-hidden rounded-xl border border-[#ECEFF2] bg-[#F4F6F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF]"
          >
            <img
              src={receiptUrl}
              alt={`Receipt you sent for ${event.title}`}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-contain"
            />
            <span className="block px-3 py-2 text-[12px] font-semibold text-[#1D4ED8]">Open full size (new tab)</span>
          </a>
        </section>
      )}

      {canCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="mt-8 h-11 w-full rounded-full border border-[#B42318] text-[14px] font-semibold text-[#B42318] hover:bg-[#FFF1F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B42318]"
        >
          Cancel registration
        </button>
      )}
    </>
  );
};

const DetailRow: React.FC<{ term: string; value: string }> = ({ term, value }) => (
  <div className="flex items-start justify-between gap-4">
    <dt className="shrink-0 text-[#626B73]">{term}</dt>
    <dd className="min-w-0 text-right font-semibold [overflow-wrap:anywhere]">{value}</dd>
  </div>
);

const DetailSkeleton: React.FC = () => (
  <div aria-hidden="true">
    <div className="h-28 animate-pulse rounded-2xl bg-[#E5E8EB]" />
    <div className="mt-5 h-5 w-2/3 animate-pulse rounded bg-[#E5E8EB]" />
    <div className="mt-4 grid gap-3">
      {[0, 1, 2, 3].map((key) => (
        <div key={key} className="h-4 animate-pulse rounded bg-[#F1F2F4]" />
      ))}
    </div>
  </div>
);

export default RegistrationDetailView;
