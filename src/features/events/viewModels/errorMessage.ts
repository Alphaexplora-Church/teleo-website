import { RegistrationApiError } from '../models/registrationApi';

/** The member-safe message for a failed request; anything unexpected gets the fallback. */
export const toErrorMessage = (error: unknown, fallback: string): string => {
  if (error instanceof RegistrationApiError) return error.message;
  // A malformed response or a bug: worth a trace, not worth showing.
  console.error(error);
  return fallback;
};
