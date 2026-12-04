// The receipt image field of the register sheet: the chosen file, its
// preview and its error.
import { useCallback, useEffect, useState } from 'react';
import { validateReceiptFile } from '../models/registrationTypes';

export interface ReceiptPicker {
  file: File | null;
  previewUrl: string | null;
  error: string | null;
  choose: (file: File | null) => void;
  /** Shows the error if there is one; returns the file when it is valid. */
  validate: () => File | null;
  reset: () => void;
}

export const useReceiptPicker = (): ReceiptPicker => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Each preview is an object URL; free it when it is replaced or the sheet closes.
  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const choose = useCallback((next: File | null) => {
    // Picking a file is one deliberate action, so it is checked straight away.
    setFile(next);
    setError(next ? validateReceiptFile(next) : null);
    setPreviewUrl(next && next.type.startsWith('image/') ? URL.createObjectURL(next) : null);
  }, []);

  const validate = useCallback(() => {
    const message = validateReceiptFile(file);
    setError(message);
    return message ? null : file;
  }, [file]);

  const reset = useCallback(() => {
    setFile(null);
    setPreviewUrl(null);
    setError(null);
  }, []);

  return { file, previewUrl, error, choose, validate, reset };
};
