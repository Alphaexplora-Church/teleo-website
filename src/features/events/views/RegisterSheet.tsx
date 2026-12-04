// TLF-02: confirm a free registration, pay for a paid one (receipt or pay at
// the door), or send a new receipt after the church returned one.
import React from 'react';
import { RECEIPT_MIME_TYPES, type RegisterPayment } from '../models/registrationTypes';
import { useRegisterSheetForm, type SheetMode } from '../viewModels/useRegisterSheetForm';
import BottomSheet from './BottomSheet';
import Spinner from './Spinner';

export interface SheetEvent {
  title: string;
  when?: string;
  location?: string;
  isPaid: boolean;
  fee: string;
  paymentInstructions?: string;
}

interface RegisterSheetProps {
  open: boolean;
  mode: SheetMode;
  event: SheetEvent;
  /** The church's reason for returning the last receipt. */
  adminNote?: string | null;
  isSubmitting: boolean;
  error: string | null;
  onRegister: (payment: RegisterPayment) => void;
  onResubmit: (receipt: File) => void;
  onClose: () => void;
}

const TITLE_ID = 'register-sheet-title';

const RegisterSheet: React.FC<RegisterSheetProps> = ({ open, isSubmitting, onClose, mode, ...rest }) => (
  <BottomSheet open={open} labelledBy={TITLE_ID} onClose={onClose} isDismissible={!isSubmitting}>
    <RegisterSheetForm mode={mode} isSubmitting={isSubmitting} onClose={onClose} {...rest} />
  </BottomSheet>
);

// Mounted only while the sheet is open, so every opening starts clean.
const RegisterSheetForm: React.FC<Omit<RegisterSheetProps, 'open'>> = ({
  mode,
  event,
  adminNote,
  isSubmitting,
  error,
  onRegister,
  onResubmit,
  onClose,
}) => {
  const { method, setMethod, needsReceipt, receipt, handleSubmit } = useRegisterSheetForm({
    mode,
    isPaid: event.isPaid,
    isSubmitting,
    onRegister,
    onResubmit,
  });

  const isResubmit = mode === 'resubmit';
  const showPaymentDetails = event.isPaid && needsReceipt;
  const submitLabel = isResubmit
    ? 'Send new receipt'
    : !event.isPaid
      ? 'Confirm registration'
      : method === 'pay_at_door'
        ? 'Hold my seat'
        : 'Submit receipt';

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 id={TITLE_ID} className="text-[18px] font-bold text-[#001739]">
        {isResubmit ? 'Send a new receipt' : 'Register for this event'}
      </h2>

      <div className="mt-3 rounded-2xl bg-[#F4F6F8] px-4 py-3">
        <p className="text-[14px] font-bold leading-5 break-words">{event.title}</p>
        {event.when && <p className="mt-1 text-[12px] text-[#4F4F4F]">{event.when}</p>}
        {event.location && <p className="mt-0.5 text-[12px] text-[#4F4F4F] break-words">{event.location}</p>}
        <p className="mt-2 inline-flex rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-[#001739]">
          {event.fee}
        </p>
      </div>

      {isResubmit && adminNote && (
        <div className="mt-4 rounded-2xl border border-[#F2C94C] bg-[#FFF8E1] px-4 py-3">
          <p className="text-[12px] font-bold text-[#7A5600]">The church returned your receipt</p>
          <p className="mt-1 whitespace-pre-line text-[13px] leading-5 text-[#4F3B00] [overflow-wrap:anywhere]">{adminNote}</p>
        </div>
      )}

      {!event.isPaid && !isResubmit && (
        <p className="mt-4 text-[14px] leading-5 text-[#4F4F4F]">This event is free. Confirm to save your seat.</p>
      )}

      {event.isPaid && !isResubmit && (
        <fieldset className="mt-4">
          <legend className="text-[14px] font-bold">How will you pay?</legend>
          <div className="mt-2 grid gap-2">
            <PaymentOption
              value="receipt"
              checked={method === 'receipt'}
              onSelect={() => setMethod('receipt')}
              title="I already paid"
              hint="Upload a photo or screenshot of your receipt."
            />
            <PaymentOption
              value="pay_at_door"
              checked={method === 'pay_at_door'}
              onSelect={() => setMethod('pay_at_door')}
              title="Pay at the door"
              hint="We hold your seat; pay when you arrive."
            />
          </div>
        </fieldset>
      )}

      {showPaymentDetails && (
        <section className="mt-4 rounded-2xl border border-[#DBE0E4] px-4 py-3" aria-labelledby="payment-details-title">
          <h3 id="payment-details-title" className="text-[13px] font-bold">How to pay</h3>
          <p className="mt-1 whitespace-pre-line text-[13px] leading-5 text-[#4F4F4F] [overflow-wrap:anywhere]">
            {event.paymentInstructions ??
              'Your church hasn’t added payment details here. Check the event post or ask your church how to pay.'}
          </p>
        </section>
      )}

      {needsReceipt && (
        <div className="mt-4">
          <label htmlFor="receipt-input" className="text-[14px] font-bold">
            Receipt image
          </label>
          <input
            id="receipt-input"
            type="file"
            accept={RECEIPT_MIME_TYPES.join(',')}
            aria-invalid={receipt.error ? true : undefined}
            aria-describedby="receipt-input-note"
            onChange={(e) => receipt.choose(e.currentTarget.files?.[0] ?? null)}
            className="mt-2 block w-full min-h-11 rounded-xl border border-[#DBE0E4] text-base text-[#4F4F4F] file:mr-3 file:min-h-11 file:cursor-pointer file:border-0 file:bg-[#001739] file:px-4 file:text-[14px] file:font-semibold file:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF]"
          />
          <p
            id="receipt-input-note"
            className={`mt-1.5 text-[12px] ${receipt.error ? 'font-semibold text-[#B42318]' : 'text-[#626B73]'}`}
          >
            {receipt.error ?? 'JPG, PNG, WEBP or GIF, up to 5 MB.'}
          </p>
          {receipt.previewUrl && !receipt.error && (
            <img
              src={receipt.previewUrl}
              alt="Preview of the receipt you chose"
              className="mt-3 max-h-56 w-full rounded-xl border border-[#ECEFF2] object-contain bg-[#F4F6F8]"
            />
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-[#FFF1F1] px-4 py-3 text-[13px] text-[#A11]">
          {error}
        </p>
      )}

      <div className="mt-5 grid gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#001739] text-[14px] font-bold text-white shadow-[0_4px_12px_rgba(0,23,57,0.22)] transition-transform active:scale-[0.99] disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF] focus-visible:ring-offset-2"
        >
          {isSubmitting && <Spinner />}
          {isSubmitting ? (isResubmit ? 'Sending…' : 'Registering…') : submitLabel}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="h-11 w-full rounded-full text-[14px] font-semibold text-[#1f2156] hover:bg-[#F4F6F8] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399FF]"
        >
          Not now
        </button>
      </div>
    </form>
  );
};

interface PaymentOptionProps {
  value: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  hint: string;
}

const PaymentOption: React.FC<PaymentOptionProps> = ({ value, checked, onSelect, title, hint }) => (
  <label
    className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#3399FF] ${checked ? 'border-[#001739] bg-[#F0F4FF]' : 'border-[#DBE0E4] bg-white'}`}
  >
    <input
      type="radio"
      name="payment-method"
      value={value}
      checked={checked}
      onChange={onSelect}
      // index.css strips the native look from every input, so the circle is drawn here.
      className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-full border-2 border-[#9AA2AA] bg-white transition-[border] checked:border-[6px] checked:border-[#001739]"
    />
    <span className="min-w-0">
      <span className="block text-[14px] font-semibold">{title}</span>
      <span className="mt-0.5 block text-[12px] leading-4 text-[#626B73]">{hint}</span>
    </span>
  </label>
);

export default RegisterSheet;
