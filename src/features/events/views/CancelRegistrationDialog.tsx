// Confirms cancelling a registration, naming the event.
import React from 'react';
import BottomSheet from './BottomSheet';
import Spinner from './Spinner';

interface CancelRegistrationDialogProps {
  open: boolean;
  eventTitle: string;
  /** Paid registrations are refunded by the church, outside the app. */
  isPaid: boolean;
  isCancelling: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

const TITLE_ID = 'cancel-registration-title';

const CancelRegistrationDialog: React.FC<CancelRegistrationDialogProps> = ({
  open,
  eventTitle,
  isPaid,
  isCancelling,
  error,
  onConfirm,
  onClose,
}) => (
  <BottomSheet open={open} labelledBy={TITLE_ID} onClose={onClose} isDismissible={!isCancelling}>
    <h2 id={TITLE_ID} className="text-[18px] font-bold text-[#001739] [overflow-wrap:anywhere]">
      Cancel your registration for {eventTitle}?
    </h2>
    <p className="mt-2 text-[14px] leading-5 text-[#4F4F4F]">
      Your seat goes to someone else. You can register again while slots are open.
      {isPaid && ' If you already paid, your church will contact you about a refund.'}
    </p>

    {error && (
      <p role="alert" className="mt-4 rounded-xl bg-[#FFF1F1] px-4 py-3 text-[13px] text-[#A11]">
        {error}
      </p>
    )}

    <div className="mt-5 grid gap-2">
      <button
        type="button"
        onClick={onConfirm}
        disabled={isCancelling}
        aria-busy={isCancelling}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#B42318] text-[14px] font-bold text-white disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B42318] focus-visible:ring-offset-2"
      >
        {isCancelling && <Spinner />}
        {isCancelling ? 'Cancelling…' : 'Cancel registration'}
      </button>
      <button
        type="button"
        onClick={onClose}
        disabled={isCancelling}
        className="h-11 w-full rounded-full text-[14px] font-semibold text-[#1f2156] hover:bg-[#F4F6F8] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF]"
      >
        Keep my seat
      </button>
    </div>
  </BottomSheet>
);

export default CancelRegistrationDialog;
