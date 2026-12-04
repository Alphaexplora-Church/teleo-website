// TLF-02: the register sheet's form. A free event only needs a confirmation;
// a paid one needs a receipt or the pay-at-the-door choice; a resubmission
// needs a new receipt.
import { useState, type FormEvent } from 'react';
import type { RegisterPayment } from '../models/registrationTypes';
import { useReceiptPicker, type ReceiptPicker } from './useReceiptPicker';

export type SheetMode = 'register' | 'resubmit';
export type PaidMethod = 'receipt' | 'pay_at_door';

interface Options {
  mode: SheetMode;
  isPaid: boolean;
  isSubmitting: boolean;
  onRegister: (payment: RegisterPayment) => void;
  onResubmit: (receipt: File) => void;
}

export interface RegisterSheetForm {
  method: PaidMethod;
  setMethod: (method: PaidMethod) => void;
  needsReceipt: boolean;
  receipt: ReceiptPicker;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export const useRegisterSheetForm = ({
  mode,
  isPaid,
  isSubmitting,
  onRegister,
  onResubmit,
}: Options): RegisterSheetForm => {
  const [method, setMethod] = useState<PaidMethod>('receipt');
  const receipt = useReceiptPicker();
  const needsReceipt = mode === 'resubmit' || (isPaid && method === 'receipt');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // The button is disabled while pending too; this covers a fast double tap.
    if (isSubmitting) return;

    if (!needsReceipt) {
      onRegister(isPaid ? { kind: 'pay_at_door' } : { kind: 'free' });
      return;
    }

    const file = receipt.validate();
    if (!file) {
      document.getElementById('receipt-input')?.focus();
      return;
    }
    if (mode === 'resubmit') onResubmit(file);
    else onRegister({ kind: 'receipt', receipt: file });
  };

  return { method, setMethod, needsReceipt, receipt, handleSubmit };
};
