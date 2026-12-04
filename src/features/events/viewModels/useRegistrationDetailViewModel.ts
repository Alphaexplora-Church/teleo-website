// TLF-03: one registration and its receipt, with the actions it allows:
// send a new receipt (TLF-02) and cancel (TLF-04).
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  cancelRegistration,
  fetchRegistration,
  RegistrationApiError,
  resubmitReceipt,
} from '../models/registrationApi';
import { formatMoney, hasEventEnded, type RegistrationDetail } from '../models/registrationTypes';
import { toErrorMessage } from './errorMessage';
import { MY_EVENTS_PATH, type RegistrationRouteState } from './registrationRouteState';
import { useRouteNotice } from './useRouteNotice';

export type RegistrationDetailState =
  | { status: 'loading' }
  /** canRetry: false for "not yours" / "not found", where retrying can't help. */
  | { status: 'error'; message: string; canRetry: boolean }
  | { status: 'success'; registration: RegistrationDetail };

export const useRegistrationDetailViewModel = (registrationId: string) => {
  const navigate = useNavigate();
  const [state, setState] = useState<RegistrationDetailState>({ status: 'loading' });
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useRouteNotice();

  const [isReceiptSheetOpen, setIsReceiptSheetOpen] = useState(false);
  const [isSendingReceipt, setIsSendingReceipt] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);

  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetchRegistration(registrationId, controller.signal)
      .then((registration) => setState({ status: 'success', registration }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const isFinal = error instanceof RegistrationApiError && (error.status === 403 || error.status === 404);
        setState({
          status: 'error',
          message: isFinal
            ? 'This registration isn’t available. It may belong to another account.'
            : toErrorMessage(error, 'We couldn’t load this registration.'),
          canRetry: !isFinal,
        });
      });
    return () => controller.abort();
  }, [registrationId, reloadKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  const registration = state.status === 'success' ? state.registration : null;
  const isOver = registration ? hasEventEnded(registration.event.endDate) : false;
  const canSendReceipt =
    !isOver && (registration?.state === 'receipt_rejected' || registration?.state === 'pay_at_door');
  const canCancel = Boolean(registration) && registration?.state !== 'cancelled' && !isOver;
  const fee =
    registration?.event.isPaid && registration.event.feeAmount !== undefined
      ? formatMoney(registration.event.feeAmount, registration.event.currency)
      : 'Free';

  const openReceiptSheet = () => {
    setReceiptError(null);
    setIsReceiptSheetOpen(true);
  };

  const closeReceiptSheet = () => {
    if (!isSendingReceipt) setIsReceiptSheetOpen(false);
  };

  const sendReceipt = async (receipt: File) => {
    if (isSendingReceipt || !registration) return;
    setIsSendingReceipt(true);
    setReceiptError(null);
    try {
      const updated = await resubmitReceipt(registration.registrationId, receipt);
      setState({ status: 'success', registration: updated });
      setIsReceiptSheetOpen(false);
      setNotice('New receipt sent. Your church will review it.');
    } catch (error) {
      setReceiptError(toErrorMessage(error, 'We couldn’t send your receipt. Try again.'));
    } finally {
      setIsSendingReceipt(false);
    }
  };

  const openCancel = () => {
    setCancelError(null);
    setIsCancelOpen(true);
  };

  const closeCancel = () => {
    if (!isCancelling) setIsCancelOpen(false);
  };

  const confirmCancel = async () => {
    if (isCancelling || !registration) return;
    setIsCancelling(true);
    setCancelError(null);
    try {
      const result = await cancelRegistration(registration.registrationId);
      const routeState: RegistrationRouteState = {
        notice: result.refundRequired
          ? 'Registration cancelled. Your church will contact you about your refund.'
          : 'Registration cancelled.',
      };
      navigate(MY_EVENTS_PATH, { state: routeState });
    } catch (error) {
      setCancelError(toErrorMessage(error, 'We couldn’t cancel your registration. Try again.'));
      setIsCancelling(false);
    }
  };

  return {
    state,
    retry,
    notice,
    dismissNotice: () => setNotice(null),
    fee,
    isOver,
    canSendReceipt,
    canCancel,
    isReceiptSheetOpen,
    isSendingReceipt,
    receiptError,
    openReceiptSheet,
    closeReceiptSheet,
    sendReceipt,
    isCancelOpen,
    isCancelling,
    cancelError,
    openCancel,
    closeCancel,
    confirmCancel,
  };
};
