// features/shell/views/AppShell.tsx
// View: Post-authentication App Shell
// Renders: Sticky Top Header + Scrollable Content Area + Sticky Bottom Nav
// Tab switching is entirely state-driven - no URL changes, no shell re-mounts.

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNavBar from '../../../shared/components/BottomNavBar';
import { useShellViewModel } from '../viewModels/useShellViewModel';
import searchIcon from '../../../assets/icons/Search Button.svg';
import notificationIcon from '../../../assets/icons/Notification Icon.svg';
import profileIcon from '../../../assets/icons/Peofile Icon.svg';
import teleoMini from '../../../assets/icons/teleo-mini.svg';

import HomeFeedView from '../../home/views/HomeFeedView';
import ServicesView from '../../services/views/ServicesView';
import SelectChurchView from '../../services/select-church/views/SelectChurchView';
import BookingView from '../../services/booking/views/BookingView';
import BookingScheduleView from '../../services/booking/views/BookingScheduleView';
import PrayerWallView from '../../prayer-wall/views/PrayerWallView';
import ContentCatalogView from '../../content/views/ContentCatalogView';
import ContentDetailView from '../../content/content-detail/views/ContentDetailView';
import MyListView from '../../content/views/MyListView';
import ProfileView from '../../profile/views/ProfileView';
import FindMyChurchView from '../../profile/findmychurch/views/FindMyChurchView';
import AccountInformationView from '../../profile/accountinformation/views/AccountInformationView';
import EditProfilePictureView from '../../profile/accountinformation/views/EditProfilePictureView';
import SecurityView from '../../profile/security/views/SecurityView';
import ChangeEmailView from '../../profile/security/change-email/views/ChangeEmailView';
import VerificationView from '../../profile/security/change-email/views/VerificationView';
import ChangeNumberView from '../../profile/security/change-number/views/ChangeNumberView';
import OtpView from '../../profile/security/change-number/views/OtpView';
import ChangePasswordView from '../../profile/security/change-password/views/ChangePasswordView';
import PrivacyPolicyView from '../../profile/security/views/PrivacyPolicyView';
import NotificationView from '../../profile/views/NotificationView';
import HelpView from '../../profile/views/HelpView';
import HistoryView from '../../profile/views/HistoryView';
import GivingView from '../../giving/views/GivingView';
import FriendsView from '../../profile/views/FriendsView';
import PublicProfileView from '../../profile/views/PublicProfileView';
import ChurchProfileView from '../../profile/churchprofile/views/ChurchProfileView';
import ChatView from '../../chat/views/ChatView';
import DiscipleshipView from '../../discipleship/views/DiscipleshipView';
import MyRegisteredEventsView from '../../events/views/MyRegisteredEventsView';
import RegistrationDetailView from '../../events/views/RegistrationDetailView';

const TAB_PAGES: Record<string, React.FC> = {
  home: HomeFeedView,
  services: ServicesView,
  'prayer-wall': PrayerWallView,
  content: ContentCatalogView,
  discipleship: DiscipleshipView,
  giving: GivingView,
  chat: ChatView,

  'find-my-church': FindMyChurchView,
  'account-information': AccountInformationView,
  'edit-profile-picture': EditProfilePictureView,
  security: SecurityView,
  'change-email': ChangeEmailView,
  'my-list': MyListView,
};

const BackChevron: React.FC = () => (
  <svg className="w-[7.4px] h-3" viewBox="0 0 8 13" fill="none" aria-hidden="true">
    <polyline
      points="7 1 1 6.5 7 12"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface BackHeaderProps {
  title: string;
  onBack: () => void;
}

const BackHeader: React.FC<BackHeaderProps> = ({ title, onBack }) => (
  <div className="flex items-center gap-5 h-15">
    <button
      type="button"
      aria-label="Go back"
      onClick={onBack}
      className="flex items-center justify-center relative cursor-pointer border-none bg-transparent text-[#1f2156] transition-opacity hover:opacity-75"
    >
      <BackChevron />
    </button>
    <h1 className="font-medium text-[#1f2156] text-xl leading-6 tracking-normal font-sans">
      {title}
    </h1>
  </div>
);

interface HeaderAvatarProps {
  profilePictureUrl?: string | null;
  onClick: () => void;
}

const HeaderAvatar: React.FC<HeaderAvatarProps> = ({
  profilePictureUrl,
  onClick,
}) => {
  const [imgError, setImgError] = React.useState(false);

  return (
    <button id="btn-header-profile-avatar" type="button" aria-label="Go to Profile" onClick={onClick} className="relative w-8 h-8 rounded-full border-none bg-transparent cursor-pointer flex items-center justify-center p-0 shrink-0 transition-opacity hover:opacity-80 active:scale-95">
      {profilePictureUrl && !imgError ? (
        <img
          src={profilePictureUrl}
          alt="Profile"
          onError={() => setImgError(true)}
          className="w-8 h-8 rounded-full object-cover ring-2 ring-white/30"
        />
      ) : (
        <img src={profileIcon} alt="" className="h-6.25 w-6.25" />
      )}
    </button>
  );
};

const AppShell: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    navigateToProfile,
    navigateToContent,
    navigateToFindMyChurch,
    navigateToAccountInformation,
    navigateToEditProfilePicture,
    navigateToSecurity,
    navigateToChangeEmail,
    navigateToVerifyEmail,
    navigateToChangeNumber,
    navigateToVerifyNumber,
    navigateToChangePassword,
    navigateToPrivacyPolicy,
    navigateToNotifications,
    navigateToHelp,
    navigateToHistory,
    navigateToMyEvents,
    viewingRegistrationId,
    navigateToChurchProfile,
    navigateToFriends,
    navigateToPublicProfile,
    viewingUserId,
    churchProfileTab,
    friendsInitialTab,
    navigateToServices,
    navigateToSelectChurch,
    navigateToBooking,
    navigateToBookingSchedule,
    selectedServiceName,
    selectedChurchForBooking,
    verifyEmailTarget,
    verifyNumberTarget,
    selectedChurch,
    viewingChurch,
    selectChurch,
    updateSelectedChurch,
    showBrandText,
  } = useShellViewModel();

  const location = useLocation();
  const navigate = useNavigate();
  const isContentDetail = activeTab === 'content' && Boolean(location.pathname.split('/')[2]);
  const ActivePage = TAB_PAGES[activeTab] ?? HomeFeedView;
  const isSubPage = [
    'profile',
    'find-my-church',
    'my-list',
    'account-information',
    'edit-profile-picture',
    'security',
    'change-email',
    'verify-email',
    'change-number',
    'verify-number',
    'change-password',
    'privacy-policy',
    'notifications',
    'help',
    'history',
    'church-profile',
    'select-church',
    'booking',
    'booking-schedule',
    'friends',
    'public-profile',
    'my-events',
  ].includes(activeTab);

  return (
    <div className="w-full max-w-md min-h-dvh bg-white flex flex-col relative ring-1 ring-black/4 shadow-card">
      <header className="w-full bg-navy text-white">
        {activeTab === 'profile' || activeTab === 'church-profile' || activeTab === 'friends' || activeTab === 'public-profile' || isContentDetail ? null : isSubPage ? (
          <div
            className="flex items-center gap-5 px-5 h-14.75 bg-white border-b border-gray-200 shadow-[0_1px_8px_rgba(27,50,82,0.06)]"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            {activeTab === 'find-my-church' && (
              <BackHeader title="Find My Church" onBack={navigateToProfile} />
            )}
            {activeTab === 'my-list' && (
              <BackHeader title="My List" onBack={navigateToContent} />
            )}
            {activeTab === 'account-information' && (
              <BackHeader title="Profile" onBack={navigateToProfile} />
            )}
            {activeTab === 'edit-profile-picture' && (
              <BackHeader title="Edit Profile Picture" onBack={navigateToAccountInformation} />
            )}
            {activeTab === 'security' && (
              <BackHeader title="Security & Privacy" onBack={navigateToProfile} />
            )}
            {activeTab === 'change-email' && (
              <BackHeader title="Change Email" onBack={navigateToSecurity} />
            )}
            {activeTab === 'verify-email' && (
              <BackHeader title="Verify Email" onBack={navigateToChangeEmail} />
            )}
            {activeTab === 'change-number' && (
              <BackHeader title="Change Phone Number" onBack={navigateToSecurity} />
            )}
            {activeTab === 'verify-number' && (
              <BackHeader title="Verify OTP" onBack={navigateToChangeNumber} />
            )}
            {activeTab === 'change-password' && (
              <BackHeader title="Change Password" onBack={navigateToSecurity} />
            )}
            {activeTab === 'privacy-policy' && (
              <BackHeader title="Privacy Policy" onBack={navigateToSecurity} />
            )}
            {activeTab === 'notifications' && (
              <BackHeader title="Notifications" onBack={navigateToProfile} />
            )}
            {activeTab === 'help' && (
              <BackHeader title="Help & FAQs" onBack={navigateToProfile} />
            )}
            {activeTab === 'history' && (
              <BackHeader title="History" onBack={navigateToProfile} />
            )}
            {activeTab === 'my-events' && (
              viewingRegistrationId
                ? <BackHeader title="Registration" onBack={navigateToMyEvents} />
                : <BackHeader title="My Registered Events" onBack={navigateToProfile} />
            )}
            {activeTab === 'select-church' && (
              <BackHeader
                title={selectedServiceName ? `Select Church (${selectedServiceName})` : 'Select Church'}
                onBack={navigateToServices}
              />
            )}
            {activeTab === 'booking' && (
              <BackHeader
                title={selectedServiceName ? `${selectedServiceName} Overview` : 'Service Overview'}
                onBack={() => navigateToSelectChurch(selectedServiceName)}
              />
            )}
            {activeTab === 'booking-schedule' && (
              <BackHeader
                title="Schedule Booking"
                onBack={() => navigateToBooking(selectedChurchForBooking ?? undefined)}
              />
            )}
          </div>
        ) : (
          <div
            className="flex items-center justify-between px-5 h-14.75"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            <div className="flex items-center gap-2">
              <img src={teleoMini} alt="Teleo" className="h-8 w-8 shrink-0" />
              <span
                className={[
                  'overflow-hidden whitespace-nowrap text-[24px] font-black leading-none tracking-[5px] text-white',
                  'transition-all duration-700 ease-in-out',
                  showBrandText
                    ? 'max-w-33.75 translate-x-0 opacity-100'
                    : 'max-w-0 -translate-x-2 opacity-0',
                ].join(' ')}
              >
                TELEO
              </span>
            </div>

            <div className="flex items-center gap-3 text-white">
              <button
                type="button"
                aria-label="Search"
                className="flex h-10 w-10 items-center justify-center"
              >
                <img src={searchIcon} alt="" className="h-9.5 w-9" />
              </button>

              <button
                type="button"
                aria-label="Notifications"
                className="relative flex h-10 w-8 items-center justify-center rounded-full border-none bg-transparent cursor-pointer"
              >
                <img src={notificationIcon} alt="" className="h-6.25 w-6.25" />
                <span
                  className="absolute top-0 right-0 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#FFAF00] px-1 text-[10px] font-bold text-navy"
                  aria-hidden="true"
                >
                  3
                </span>
              </button>

              <HeaderAvatar onClick={navigateToProfile} />
            </div>
          </div>
        )}
      </header>

      <main
        className="flex-1 w-full overflow-y-auto"
        id="dashboard-content-area"
        aria-live="polite"
        aria-label={`${activeTab} page`}
      >
        {activeTab === 'services' ? (
          <ServicesView
            onNavigateToSelectChurch={navigateToSelectChurch}
            onNavigateToChurchProfile={navigateToChurchProfile}
          />
        ) : activeTab === 'select-church' ? (
          <SelectChurchView
            serviceName={selectedServiceName}
            onChurchSelect={(church) => navigateToBooking(church)}
          />
        ) : activeTab === 'booking' ? (
          <BookingView
            serviceName={selectedServiceName}
            churchName={selectedChurchForBooking?.name}
            onProceedToSchedule={navigateToBookingSchedule}
          />
        ) : activeTab === 'booking-schedule' ? (
          <BookingScheduleView
            serviceName={selectedServiceName}
            churchName={selectedChurchForBooking?.name}
            onBookingComplete={navigateToServices}
          />
        ) : activeTab === 'home' ? (
          <HomeFeedView onFindMyChurch={navigateToFindMyChurch} />
        ) : activeTab === 'profile' ? (
          <ProfileView
            onFindMyChurch={navigateToFindMyChurch}
            selectedChurch={selectedChurch}
            onChangeChurch={navigateToFindMyChurch}
            onAccountInformation={navigateToAccountInformation}
            onSecurity={navigateToSecurity}
            onNotifications={navigateToNotifications}
            onHelp={navigateToHelp}
            onChurchProfile={navigateToChurchProfile}
            onGiving={() => setActiveTab('giving')}
            onPrayers={() => setActiveTab('prayer-wall')}
            onHistory={navigateToHistory}
            onMyEvents={navigateToMyEvents}
            onServices={() => setActiveTab('services')}
            onFriends={() => navigateToFriends('Teleo Friends')}
            onFollowing={() => navigateToFriends('Church Following')}
            onBack={() => setActiveTab('home')}
          />
        ) : activeTab === 'find-my-church' ? (
          <FindMyChurchView onChurchSelect={selectChurch} />
        ) : activeTab === 'my-list' ? (
          <MyListView onSeriesSelect={(seriesId) => navigate(`/content/${seriesId}`)} />
        ) : activeTab === 'account-information' ? (
          <AccountInformationView onEditProfilePicture={navigateToEditProfilePicture} />
        ) : activeTab === 'edit-profile-picture' ? (
          <EditProfilePictureView />
        ) : activeTab === 'security' ? (
          <SecurityView
            onChangeEmail={navigateToChangeEmail}
            onChangeNumber={navigateToChangeNumber}
            onChangePassword={navigateToChangePassword}
            onChangePrivacyPolicy={navigateToPrivacyPolicy}
          />
        ) : activeTab === 'change-email' ? (
          <ChangeEmailView onCodeSent={navigateToVerifyEmail} />
        ) : activeTab === 'verify-email' ? (
          <VerificationView
            targetEmail={verifyEmailTarget}
            onSuccess={() => {
              setTimeout(navigateToSecurity, 2000);
            }}
          />
        ) : activeTab === 'change-number' ? (
          <ChangeNumberView onOtpSent={navigateToVerifyNumber} />
        ) : activeTab === 'verify-number' ? (
          <OtpView
            targetNumber={verifyNumberTarget}
            onSuccess={() => {
              setTimeout(navigateToSecurity, 2000);
            }}
          />
        ) : activeTab === 'change-password' ? (
          <ChangePasswordView
            onSuccess={() => {
              setTimeout(navigateToSecurity, 2000);
            }}
          />
        ) : activeTab === 'privacy-policy' ? (
          <PrivacyPolicyView />
        ) : activeTab === 'notifications' ? (
          <NotificationView onSuccess={() => setTimeout(navigateToProfile, 2000)} />
        ) : activeTab === 'help' ? (
          <HelpView />
        ) : activeTab === 'history' ? (
          <HistoryView />
        ) : activeTab === 'my-events' ? (
          viewingRegistrationId
            ? <RegistrationDetailView key={viewingRegistrationId} registrationId={viewingRegistrationId} />
            : <MyRegisteredEventsView />
        ) : activeTab === 'friends' ? (
          <FriendsView
            initialTab={friendsInitialTab}
            onBack={navigateToProfile}
            onUserClick={navigateToPublicProfile}
          />
        ) : activeTab === 'public-profile' ? (
          <PublicProfileView
            userId={String(viewingUserId ?? '')}
            onBack={() => navigateToFriends(friendsInitialTab)}
          />
        ) : activeTab === 'church-profile' ? (
          <ChurchProfileView
            onBack={navigateToFindMyChurch}
            churchId={viewingChurch?.id ?? selectedChurch?.id}
            initialTab={churchProfileTab}
            onHomeChurchChange={(isHome, churchData) =>
              updateSelectedChurch(isHome ? (churchData ?? null) : null)
            }
            onServiceSelect={(serviceName, church) =>
              navigateToBooking(church, serviceName)
            }
          />
        ) : isContentDetail ? (
          <ContentDetailView />
        ) : (
          <ActivePage />
        )}
      </main>

      <div className="sticky bottom-0 z-50 w-full">
        <BottomNavBar activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  );
};

export default AppShell;
