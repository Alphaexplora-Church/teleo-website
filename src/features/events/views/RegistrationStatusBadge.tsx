import React from 'react';
import type { RegistrationState } from '../models/registrationTypes';

type BadgeState = RegistrationState | 'cancelled' | 'event_cancelled' | 'ended';

// Each state has its own icon and word, so color is never the only signal.
const BADGES = {
  confirmed: { label: 'Registered', icon: '✓', className: 'bg-[#E7F6EC] text-[#14532D]' },
  awaiting_review: { label: 'Awaiting review', icon: '⏳', className: 'bg-[#EAF2FF] text-[#1E3A8A]' },
  receipt_rejected: { label: 'Receipt returned', icon: '!', className: 'bg-[#FFF1E6] text-[#8A2C0D]' },
  pay_at_door: { label: 'Pay at the door', icon: '₱', className: 'bg-[#FFF8E1] text-[#6B4E00]' },
  cancelled: { label: 'Cancelled', icon: '×', className: 'bg-[#F1F2F4] text-[#4B5563]' },
  event_cancelled: { label: 'Event cancelled', icon: '×', className: 'bg-[#FDECEC] text-[#8B1A1A]' },
  ended: { label: 'Ended', icon: '•', className: 'bg-[#F1F2F4] text-[#4B5563]' },
} satisfies Record<BadgeState, { label: string; icon: string; className: string }>;

interface RegistrationStatusBadgeProps {
  state: BadgeState;
  className?: string;
}

const RegistrationStatusBadge: React.FC<RegistrationStatusBadgeProps> = ({ state, className = '' }) => {
  const badge = BADGES[state];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold leading-none ${badge.className} ${className}`}
    >
      <span aria-hidden="true">{badge.icon}</span>
      {badge.label}
    </span>
  );
};

export default RegistrationStatusBadge;
