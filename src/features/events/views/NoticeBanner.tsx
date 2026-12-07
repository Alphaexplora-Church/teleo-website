import React from 'react';

interface NoticeBannerProps {
  notice: string | null;
  onDismiss: () => void;
}

/** A success message after an action; the live region is always mounted so it is announced. */
const NoticeBanner: React.FC<NoticeBannerProps> = ({ notice, onDismiss }) => (
  <div aria-live="polite" role="status">
    {notice && (
      <div className="mb-4 flex items-start gap-3 rounded-2xl bg-[#E7F6EC] px-4 py-3 text-[13px] leading-5 text-[#14532D]">
        <span aria-hidden="true" className="font-bold">✓</span>
        <p className="min-w-0 flex-1 [overflow-wrap:anywhere]">{notice}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[18px] leading-none hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]"
        >
          ×
        </button>
      </div>
    )}
  </div>
);

export default NoticeBanner;
