import { useEffect, useMemo, useState } from 'react';
import { fetchTodaysGospel } from '../models/gospelApi';
import {
  buildHeroSlides,
  ChurchMembershipRequiredError,
  fetchHomeFeed,
  isFeaturedEvent,
} from '../models/homeApi';
import type { DailyGospel } from '../models/gospelTypes';
import type { FeedPostModel } from '../models/homeTypes';
import { useMyRegistrations } from '../../events/viewModels/useMyRegistrations';

export const useHomeViewModel = () => {
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [feedPosts, setFeedPosts] = useState<FeedPostModel[]>([]);
  const [selectedPost, setSelectedPost] = useState<FeedPostModel | null>(null);
  // Set when the post was opened from its Register button, to open the sheet.
  const [startRegistration, setStartRegistration] = useState(false);
  // The register state of each event (TLF-01). A failure here only costs the
  // badges: Register still works and the API refuses a duplicate.
  const myRegistrations = useMyRegistrations();
  const [dailyGospel, setDailyGospel] = useState<DailyGospel | null>(null);
  const [isGospelLoading, setIsGospelLoading] = useState(true);
  const [gospelError, setGospelError] = useState<string | null>(null);
  const [isFeedLoading, setIsFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [needsChurchMembership, setNeedsChurchMembership] = useState(false);

  useEffect(() => {
    let isCurrent = true;

    const loadFeed = async () => {
      setIsFeedLoading(true);
      setFeedError(null);
      setNeedsChurchMembership(false);

      try {
        const posts = await fetchHomeFeed();
        if (isCurrent) setFeedPosts(posts);
      } catch (error) {
        if (isCurrent) {
          if (error instanceof ChurchMembershipRequiredError) {
            setNeedsChurchMembership(true);
          } else {
            setFeedError(
              error instanceof Error ? error.message : 'Unable to load the home feed.',
            );
          }
        }
      } finally {
        if (isCurrent) setIsFeedLoading(false);
      }
    };

    void loadFeed();
    return () => {
      isCurrent = false;
    };
  }, []);

  const heroSlides = useMemo(() => buildHeroSlides(feedPosts), [feedPosts]);
  const posts = useMemo(
    () => feedPosts.filter((post) => !isFeaturedEvent(post)),
    [feedPosts],
  );

  useEffect(() => {
    setActiveHeroIndex((current) =>
      current < heroSlides.length ? current : 0,
    );

    if (heroSlides.length < 2) return;

    const timer = window.setInterval(
      () =>
        setActiveHeroIndex((current) => (current + 1) % heroSlides.length),
      6500,
    );
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  useEffect(() => {
    let isActive = true;

    const loadGospel = async () => {
      try {
        const gospel = await fetchTodaysGospel();
        if (!isActive) return;
        setDailyGospel(gospel);
        setGospelError(null);
      } catch (error) {
        if (!isActive) return;
        setDailyGospel(null);
        setGospelError(
          error instanceof Error
            ? error.message
            : 'Unable to load Gospel of the day.',
        );
      } finally {
        if (isActive) setIsGospelLoading(false);
      }
    };

    void loadGospel();

    return () => {
      isActive = false;
    };
  }, []);

  return {
    activeHeroIndex,
    setActiveHeroIndex,
    heroSlides,
    dailyGospel,
    isGospelLoading,
    gospelError,
    posts,
    isFeedLoading,
    feedError,
    needsChurchMembership,
    selectedPost,
    openPost: (post: FeedPostModel) => {
      setStartRegistration(false);
      setSelectedPost(post);
    },
    registerForPost: (post: FeedPostModel) => {
      setStartRegistration(true);
      setSelectedPost(post);
    },
    openEventPost: (postId: string) => {
      setStartRegistration(false);
      setSelectedPost(feedPosts.find((post) => post.id === postId) ?? null);
    },
    closePost: () => setSelectedPost(null),
    startRegistration,
    registrationsByEventId: myRegistrations.byEventId,
    isLoadingRegistrations: myRegistrations.state.status === 'loading',
    reloadRegistrations: myRegistrations.reload,
  };
};
