// A modal sheet on the native <dialog>: the browser traps focus, makes the
// page behind it inert, closes it on Escape and returns focus to the control
// that opened it.
import React, { useEffect, useRef } from 'react';

const stopPropagation = (event: React.SyntheticEvent) => event.stopPropagation();

interface BottomSheetProps {
  open: boolean;
  /** id of the sheet's title, which labels the dialog. */
  labelledBy: string;
  onClose: () => void;
  /** While a request is running the sheet can't be dismissed. */
  isDismissible?: boolean;
  children: React.ReactNode;
}

const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  labelledBy,
  onClose,
  isDismissible = true,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // Syncs React's open flag with the dialog element (a DOM API).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return undefined;

    // The feed scrolls inside the shell's <main>; keep it still behind the sheet.
    const scroller = document.getElementById('dashboard-content-area');
    const previousOverflow = scroller?.style.overflow ?? '';
    if (scroller) scroller.style.overflow = 'hidden';
    return () => {
      if (scroller) scroller.style.overflow = previousOverflow;
    };
  }, [open]);

  const handleCancel = (event: React.SyntheticEvent<HTMLDialogElement>) => {
    // Escape: let React decide, so the open flag and the element never disagree.
    event.preventDefault();
    if (isDismissible) onClose();
  };

  const handleClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    // A click on the dialog element itself is a click on the backdrop.
    if (event.target === event.currentTarget && isDismissible) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={handleCancel}
      onClick={handleClick}
      // React bubbles these to the page under the sheet, where a sideways
      // swipe means "back"; a swipe inside the sheet must not close the page.
      onTouchStart={stopPropagation}
      onTouchEnd={stopPropagation}
      onWheel={stopPropagation}
      className="m-0 mt-auto mx-auto w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-[24px] bg-white p-0 text-[#111] shadow-[0_-8px_30px_rgba(0,23,57,0.18)] backdrop:bg-[#001739]/45"
    >
      <div className="px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#DBE0E4]" aria-hidden="true" />
        {open && children}
      </div>
    </dialog>
  );
};

export default BottomSheet;
