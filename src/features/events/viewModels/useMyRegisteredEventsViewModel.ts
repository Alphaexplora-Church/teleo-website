// TLF-04: My Registered Events, upcoming first, with cancelling.
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cancelRegistration } from '../models/registrationApi';
import { hasEventEnded, type MyRegistration } from '../models/registrationTypes';
import { toErrorMessage } from './errorMessage';
import { registrationPath } from './registrationRouteState';
import { useMyRegistrations } from './useMyRegistrations';
import { useRouteNotice } from './useRouteNotice';

export const useMyRegisteredEventsViewModel = () => {
  const navigate = useNavigate();
  const { state, reload } = useMyRegistrations();
  const [notice, setNotice] = useRouteNotice();

  const [cancelTarget, setCancelTarget] = useState<MyRegistration | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  // The API sorts soonest first; past events go below, most recent first.
  const { upcoming, past } = useMemo(() => {
    const registrations = state.status === 'success' ? state.registrations : [];
    return {
      upcoming: registrations.filter((item) => !hasEventEnded(item.event.endDate)),
      past: registrations.filter((item) => hasEventEnded(item.event.endDate)).reverse(),
    };
  }, [state]);

  const requestCancel = (registration: MyRegistration) => {
    setCancelError(null);
    setCancelTarget(registration);
  };

  const closeCancel = () => {
    if (!isCancelling) setCancelTarget(null);
  };

  const confirmCancel = async () => {
    if (isCancelling || !cancelTarget) return;
    setIsCancelling(true);
    setCancelError(null);
    try {
      const result = await cancelRegistration(cancelTarget.registrationId);
      setCancelTarget(null);
      setNotice(
        result.refundRequired
          ? `Cancelled ${cancelTarget.event.title}. Your church will contact you about your refund.`
          : `Cancelled ${cancelTarget.event.title}.`,
      );
      reload();
    } catch (error) {
      setCancelError(toErrorMessage(error, 'We couldn’t cancel your registration. Try again.'));
    } finally {
      setIsCancelling(false);
    }
  };

  return {
    state,
    reload,
    upcoming,
    past,
    notice,
    dismissNotice: () => setNotice(null),
    openRegistration: (registration: MyRegistration) => navigate(registrationPath(registration.registrationId)),
    browseEvents: () => navigate('/home'),
    cancelTarget,
    isCancelling,
    cancelError,
    requestCancel,
    closeCancel,
    confirmCancel,
  };
};
