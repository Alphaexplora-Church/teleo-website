// features/profile/churchprofile/views/ChurchProfileView.tsx
// View layer: dumb UI only. NO API calls. Business state comes from the ViewModel.

import React, { useState, useMemo } from 'react';
import { useChurchProfileViewModel } from '../viewModels/useChurchProfileViewModel';
import type { ChurchProfileTab } from '../models/churchProfileTypes';
import FeedPost from '../../../home/views/FeedPost';

// ── Icons ────────────────────────────────────────────────────────────────────

const BackChevronIcon: React.FC = () => (
  <svg width="8" height="13" viewBox="0 0 8 13" fill="none" aria-hidden="true">
    <polyline
      points="7 1 1 6.5 7 12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LocationIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const FacebookIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="text-blue-600">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-pink-600">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const YouTubeIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="text-red-600">
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="white" />
  </svg>
);

const GlobeIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-gray-600">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const SpinnerIcon: React.FC = () => (
  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

const ExternalLinkIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

import type { Church } from '../../findmychurch/models/findMyChurchTypes';

interface ChurchProfileViewProps {
  churchId?: number;
  userHomeChurchId?: number | null;
  initialTab?: ChurchProfileTab;
  onBack?: () => void;
  onHomeChurchChange?: (isHome: boolean, churchData?: Church | null) => void;
  onServiceSelect?: (serviceName: string, church: { id: string | number; name: string }) => void;
}

// ── Component ────────────────────────────────────────────────────────────────

const ChurchProfileView: React.FC<ChurchProfileViewProps> = ({
  churchId,
  userHomeChurchId,
  initialTab = 'overview',
  onBack,
  onHomeChurchChange,
  onServiceSelect,
}) => {
  const {
    church,
    isLoading,
    error,
    isFollowing,
    isTogglingFollow,
    actionError,
    isHomeChurch,
    isTogglingHome,
    confirmationModal,
    requestSetHomeChurch,
    requestFollowChurch,
    confirmModalAction,
    cancelModalAction,
    tabs,
    activeTab,
    setActiveTab,
  } = useChurchProfileViewModel(churchId, userHomeChurchId, initialTab, onHomeChurchChange);

  const [bannerError, setBannerError] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleBackPress = () => {
    if (onBack) {
      onBack();
    } else if (window.history.length > 1) {
      window.history.back();
    }
  };

  // Dynamically filter active social links
  const socialLinks = useMemo(() => {
    if (!church) return [];
    return [
      { name: 'Facebook', url: church.facebookUrl, icon: <FacebookIcon /> },
      { name: 'Instagram', url: church.instagramUrl, icon: <InstagramIcon /> },
      { name: 'YouTube', url: church.youtubeUrl, icon: <YouTubeIcon /> },
      { name: 'Website', url: church.websiteUrl, icon: <GlobeIcon /> },
    ].filter((link) => !!link.url);
  }, [church]);

  // ── Loading state ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex flex-col w-full min-h-screen bg-gray-50 animate-pulse">
        <div className="w-full h-80 bg-gray-300" />
        <div className="w-full h-14 bg-gray-200 mt-2" />
        <div className="px-5 mt-6 space-y-4">
          <div className="w-full h-4 bg-gray-200 rounded" />
          <div className="w-5/6 h-4 bg-gray-200 rounded" />
          <div className="w-4/6 h-4 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  // ── Error state ──────────────────────────────────────────
  if (error || !church) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 bg-gray-50">
        <p className="text-red-500 bg-red-50 px-4 py-2 rounded-lg text-sm font-medium text-center">
          {error || 'Church not found.'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full min-h-screen bg-gray-50 relative">
      {/* ═══════════════════════════════════════════════════════════
          1. Hero Banner Section
          ═══════════════════════════════════════════════════════════ */}
      <section className="relative w-full min-h-65 shrink-0 flex flex-col justify-start gap-2 bg-navy overflow-hidden">
        {/* Banner Image */}
        {church.bannerUrl && !bannerError && (
          <img
            src={church.bannerUrl}
            alt={`${church.name} banner`}
            onError={() => setBannerError(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-linear-to-b from-navy/30 via-navy/60 to-navy/95" />

        {/* Top Header Row: Back Button (Left) & Church Logo Avatar (Right) */}
        <div className="relative z-10 px-4 pt-4 flex items-center justify-between">
          <button
            type="button"
            aria-label="Go back"
            onClick={handleBackPress}
            className="size-8 bg-neutral-50/20 hover:bg-neutral-50/30 active:scale-95 transition-all flex items-center justify-center border-none cursor-pointer text-white rounded-input shrink-0"
          >
            <BackChevronIcon />
          </button>

          {/* Circular Church Logo Icon */}
          <div className="size-9 rounded-full overflow-hidden border border-white/30 shadow-md bg-white/10 backdrop-blur-xs shrink-0 flex items-center justify-center">
            {church.logoUrl && !logoError ? (
              <img
                src={church.logoUrl}
                alt={`${church.name} logo`}
                onError={() => setLogoError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white text-xs font-bold uppercase">
                {church.name?.charAt(0) || 'C'}
              </span>
            )}
          </div>
        </div>

        {/* Hero Content (Centered) */}
        <div className="relative z-10 px-5 pt-1 pb-6 flex flex-col items-center justify-center text-center gap-4">
          <div className="flex flex-col items-center justify-center text-center gap-2">
            {/* Category / Type Badge (Main Church vs Sister Church) */}
            {church.churchCategory && (
              <div className="flex items-center justify-center mb-0.5">
                <span className="px-2 py-0.5 bg-white/20 outline-1 outline-white/30 backdrop-blur-md rounded text-white text-[10px] font-bold uppercase tracking-wide">
                  {church.churchCategory}
                </span>
              </div>
            )}

            {/* Church Name (Centered) */}
            <h1 className="text-white text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-center">
              {church.name}
            </h1>

            {/* Location Line (Centered) */}
            {church.location && (
              <div className="flex items-center justify-center gap-1.5 text-white/80 text-center">
                <LocationIcon />
                <span className="text-xs font-medium tracking-wide">
                  {church.location}
                </span>
              </div>
            )}

            {/* Joined Date (Centered) */}
            {church.joinedDate && (
              <p className="text-white/60 text-[10px] font-medium uppercase tracking-wider text-center mt-0.5">
                Joined {church.joinedDate}
              </p>
            )}
          </div>

          {/* Action Buttons Row (Centered) */}
          <div className="flex items-center justify-center gap-3 w-full max-w-sm mx-auto mt-1">
            <button
              type="button"
              onClick={requestSetHomeChurch}
              disabled={isTogglingHome}
              className="flex-1 min-w-32.5 h-11 bg-white text-navy rounded-full shadow-lg flex items-center justify-center gap-2 text-sm font-bold tracking-wide active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isTogglingHome ? (
                <SpinnerIcon />
              ) : isHomeChurch ? (
                'Leave Home'
              ) : (
                'Set as Home'
              )}
            </button>

            <button
              type="button"
              onClick={requestFollowChurch}
              disabled={isTogglingFollow}
              aria-busy={isTogglingFollow}
              className="flex-1 min-w-32.5 h-11 bg-white/10 outline-1 outline-white/30 backdrop-blur-md text-white rounded-full flex items-center justify-center text-sm font-bold tracking-wide hover:bg-white/20 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isTogglingFollow ? <SpinnerIcon /> : isFollowing ? 'Following' : 'Follow Church'}
            </button>
          </div>
          {actionError && (
            <p role="alert" className="max-w-sm mx-auto text-center text-xs font-semibold text-white bg-red-500/80 rounded-xl px-3 py-2">
              {actionError}
            </p>
          )}
        </div>
      </section>

      {/* Confirmation Modal */}
      {confirmationModal && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl flex flex-col items-center text-center gap-4 border border-gray-100">
            <div className="flex flex-col gap-1.5 items-center">
              <h3 id="confirm-modal-title" className="text-gray-900 text-lg font-bold">
                {confirmationModal.title}
              </h3>
              <p className="text-gray-600 text-sm font-normal leading-relaxed">
                {confirmationModal.message}
              </p>
            </div>

            <div className="flex items-center gap-3 w-full mt-2">
              <button
                type="button"
                onClick={cancelModalAction}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 active:scale-95 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmModalAction}
                className={[
                  'flex-1 py-2.5 rounded-full text-white text-sm font-semibold active:scale-95 transition-all shadow-md cursor-pointer',
                  confirmationModal.confirmVariant === 'danger'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-navy hover:bg-navy-hover',
                ].join(' ')}
              >
                {confirmationModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          2. Tab Navigation (Overview, Announcements, Events, Services)
          ═══════════════════════════════════════════════════════════ */}
      <nav
        className="w-full bg-gray-50/95 border-b border-gray-200 backdrop-blur-md sticky top-0 z-30"
        aria-label="Church profile tabs"
      >
        <div
          className={[
            'w-full max-w-4xl mx-auto flex items-center px-5 overflow-x-auto scrollbar-none',
            tabs.length < 5 ? 'justify-between gap-4 sm:justify-start sm:gap-8' : 'justify-start gap-6',
          ].join(' ')}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key as ChurchProfileTab)}
                className={[
                  'shrink-0 py-3.5 text-xs sm:text-sm font-bold tracking-wide border-b-2 cursor-pointer whitespace-nowrap transition-all duration-200',
                  isActive
                    ? 'text-gray-900 border-gray-900'
                    : 'text-gray-500 border-transparent hover:text-gray-700',
                ].join(' ')}
                aria-current={isActive ? 'page' : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ═══════════════════════════════════════════════════════════
          3. Content Area
   ═══════════════════════════════════════════════════════════ */}
      <section className="w-full max-w-4xl mx-auto px-5 pt-5 pb-6">
        {/* ── Overview Tab ──────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-8">
            {/* Description */}
            {church.overview && (
              <p className="text-gray-700 text-base font-normal leading-relaxed text-justify">
                {church.overview}
              </p>
            )}

            {/* Connect & Community */}
            {socialLinks.length > 0 && (
              <div className="flex flex-col gap-4">
                <h3 className="text-gray-900 text-lg font-bold leading-tight">
                  Connect & Community
                </h3>
                <div className="flex flex-col gap-3">
                  {socialLinks.map((link) => (
                    <a
                      key={link.name}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-12 px-4 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center gap-3 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <div className="flex items-center justify-center shrink-0">
                        {link.icon}
                      </div>
                      <span className="text-gray-900 text-sm font-semibold tracking-wide">
                        {link.name}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Visit Us */}
            {church.location && (
              <div className="flex flex-col gap-3">
                <h3 className="text-gray-900 text-lg font-bold leading-tight">
                  Visit Us
                </h3>

                {/* Actionable Address Bar */}
                <a
                  href={`https://www.google.com/maps?q=${encodeURIComponent(church.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open directions to ${church.location} in Google Maps`}
                  className="flex items-center justify-between gap-2.5 p-3.5 bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200/80 rounded-xl text-[#2563EB] hover:text-blue-700 transition-all group outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="shrink-0 text-[#2563EB]">
                      <LocationIcon />
                    </div>
                    <span className="text-sm font-semibold leading-relaxed truncate group-hover:underline">
                      {church.location}
                    </span>
                  </div>
                  <div className="shrink-0 text-[#2563EB] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ExternalLinkIcon />
                  </div>
                </a>
              </div>
            )}
          </div>
        )}

        {/* ── Announcements Tab ───────────────────────────────── */}
        {activeTab === 'announcements' && (
          <div className="-mx-5 flex flex-col">
            {church.announcements?.map((post, i) => (
              <FeedPost key={post.id} post={post} first={i === 0} onOpen={() => { }} />
            ))}
            {(!church.announcements || church.announcements.length === 0) && (
              <p className="text-center text-gray-500 py-8 px-5">No announcements at this time.</p>
            )}
          </div>
        )}

        {/* ── Events Tab ──────────────────────────────────────── */}
        {activeTab === 'events' && (
          <div className="-mx-5 flex flex-col">
            {church.events?.map((post, i) => (
              <FeedPost key={post.id} post={post} first={i === 0} onOpen={() => { }} />
            ))}
            {(!church.events || church.events.length === 0) && (
              <p className="text-center text-gray-500 py-8 px-5">No upcoming events.</p>
            )}
          </div>
        )}

        {/* ── Services Tab ────────────────────────────────────── */}
        {activeTab === 'services' && (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-gray-900 px-0.5">
              Available Services
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {church.services?.map((svc) => (
                <div
                  key={svc.id}
                  onClick={() =>
                    onServiceSelect?.(svc.name, { id: church.id, name: church.name })
                  }
                  className="relative rounded-2xl overflow-hidden shadow-sm h-48 flex flex-col justify-end bg-navy group cursor-pointer active:scale-95 transition-transform"
                >
                  {/* Background Image */}
                  {svc.image && (
                    <img
                      src={svc.image}
                      alt={svc.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-linear-to-t from-navy/90 via-navy/30 to-transparent" />

                  {/* Service Info Content */}
                  <div className="relative p-3.5 flex flex-col justify-end gap-0.5 z-10">
                    <h3 className="text-white text-sm font-bold leading-tight">
                      {svc.name}
                    </h3>
                    {svc.subtitle && (
                      <p className="text-white/80 text-xs font-medium">
                        {svc.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {(!church.services || church.services.length === 0) && (
                <p className="col-span-2 text-center text-gray-500 py-8">No services available.</p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default ChurchProfileView;
