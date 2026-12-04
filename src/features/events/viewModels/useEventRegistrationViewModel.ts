// TLF-01 / TLF-02 on an event post: the register button's state, the register
// sheet, and what happens after a registration goes through.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { EventRegistrationInfo } from '../../home/models/homeTypes';
import { RegistrationApiError, registerForEvent, resubmitReceipt } from '../models/registrationApi';
import { toRegistrationCta, type RegistrationCta } from '../models/registrationCta';
import type { MyRegistration, RegisterPayment, RegisterResult } from '../models/registrationTypes';
import { registrationPath, type RegistrationRouteState } from './registrationRouteState';
import { toErrorMessage } from './errorMessage';
import type { SheetMode } from './useRegisterSheetForm';

interface Options {
  title: string;
  info: EventRegistrationInfo;
  registration: MyRegistration | undefined;
  isLoadingRegistrations: boolean;
  /** Reload the member's registrations after one changed. */
  onChanged: () => void;
  /** Open the sheet straight away (the feed card's Register button). */
  startOpen?: boolean;
}

export interface EventRegistrationViewModel {
  cta: RegistrationCta;
  isSheetOpen: boolean;
  sheetMode: SheetMode;
  isSubmitting: boolean;
  submitError: string | null;
  handlePrimaryAction: () => void;
  viewRegistration: () => void;
  closeSheet: () => void;
  submitRegistration: (payment: RegisterPayment) => Promise<void>;
  submitReceipt: (receipt: File) => Promise<void>;
}

const noticeFor = (result: RegisterResult, payment: RegisterPayment, title: string): string => {
  if (result.status === 'confirmed') return `You’re registered for ${title}.`;
  if (payment.kind === 'pay_at_door') return 'Your seat is held. Pay at the door to confirm it.';
  return 'Receipt sent. Your church will review it and confirm your seat.';
};

export const useEventRegistrationViewModel = ({
  title,
  info,
  registration,
  isLoadingRegistrations,
  onChanged,
  startOpen = false,
}: Options): EventRegistrationViewModel => {
  const navigate = useNavigate();
  const cta = toRegistrationCta(info, registration, isLoadingRegistrations);
  const [isSheetOpen, setIsSheetOpen] = useState(startOpen);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const sheetMode: SheetMode = cta.kind === 'registered' ? 'resubmit' : 'register';
  // Only these two have a sheet; a stale open flag can't show it for the others.
  const canUseSheet =
    cta.kind === 'register' ||
    (cta.kind === 'registered' && cta.registration.state === 'receipt_rejected');

  const goToRegistration = (registrationId: string, notice?: string) => {
    const state: RegistrationRouteState = { notice };
    navigate(registrationPath(registrationId), { state });
  };

  const openSheet = () => {
    setSubmitError(null);
    setIsSheetOpen(true);
  };

  const closeSheet = () => {
    if (!isSubmitting) setIsSheetOpen(false);
  };

  const handlePrimaryAction = () => {
    switch (cta.kind) {
      case 'register':
        openSheet();
        return;
      case 'registered':
        if (cta.registration.state === 'receipt_rejected') openSheet();
        else goToRegistration(cta.registration.registrationId);
        return;
      case 'loading':
      case 'full':
      case 'closed':
        return;
      default: {
        const exhaustive: never = cta;
        return exhaustive;
      }
    }
  };

  const viewRegistration = () => {
    if (registration) goToRegistration(registration.registrationId);
  };

  const submitRegistration = async (payment: RegisterPayment) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await registerForEvent(info.eventId, payment);
      onChanged();
      goToRegistration(result.registrationId, noticeFor(result, payment, title));
    } catch (error) {
      setSubmitError(toErrorMessage(error, 'We couldn’t register you. Try again.'));
      // "Already registered" (another tab, a retried request): show the real state.
      if (error instanceof RegistrationApiError && error.status === 409) onChanged();
      setIsSubmitting(false);
    }
  };

  const submitReceipt = async (receipt: File) => {
    if (isSubmitting || !registration) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await resubmitReceipt(registration.registrationId, receipt);
      onChanged();
      goToRegistration(registration.registrationId, 'New receipt sent. Your church will review it.');
    } catch (error) {
      setSubmitError(toErrorMessage(error, 'We couldn’t send your receipt. Try again.'));
      setIsSubmitting(false);
    }
  };

  return {
    cta,
    isSheetOpen: isSheetOpen && canUseSheet,
    sheetMode,
    isSubmitting,
    submitError,
    handlePrimaryAction,
    viewRegistration,
    closeSheet,
    submitRegistration,
    submitReceipt,
  };
};
