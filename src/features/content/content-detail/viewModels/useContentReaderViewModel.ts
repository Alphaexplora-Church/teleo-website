// ViewModel Layer: Owns all state, effects, and media/scroll restoration

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ReaderChapterDetail } from '../models/contentReaderTypes';
import { fetchSeriesDetail, startPart, completePart } from '../../models/contentApi';

const SAVE_PROGRESS_ERROR = 'Could not save your progress. Please try again.';

export const useContentReaderViewModel = (seriesId?: string, partId?: string) => {
  const navigate = useNavigate();
  const [chapter, setChapter] = useState<ReaderChapterDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [readProgress, setReadProgress] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const contentContainerRef = useRef<HTMLDivElement | null>(null);
  const videoPlayerRef = useRef<HTMLIFrameElement | HTMLVideoElement | null>(null);
  // The complete endpoint 404s ("Part not started yet") until the start call
  // has landed, so every completion waits on this first.
  const startRequestRef = useRef<Promise<void> | null>(null);
  const isSavingRef = useRef<boolean>(false);

  // Opening a Part is what enrolls the member, and the completion endpoint
  // rejects a Part that was never started, so the start call has to land
  // before anything here can be marked complete.
  useEffect(() => {
    if (!seriesId || !partId) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setActionError(null);
    startRequestRef.current = null;

    const load = async () => {
      try {
        const series = await fetchSeriesDetail(seriesId);
        if (cancelled) return;

        const index = series.parts.findIndex((part) => part.part_id === partId);
        if (index === -1) {
          setError('This part is no longer available.');
          setLoading(false);
          return;
        }

        const part = series.parts[index];

        setChapter({
          part_id: part.part_id,
          series_id: seriesId,
          part_order: part.part_order,
          title: part.title,
          series_title: series.title,
          total_parts: series.parts.length,
          media_url: part.media_url,
          media_type: part.media_type,
          media_duration_seconds: part.media_duration_seconds,
          reading_text: part.reading_text,
          estimated_read_time_minutes: part.estimated_read_time_minutes,
          is_completed: part.is_completed === true,
          previous_part_id: index > 0 ? series.parts[index - 1].part_id : null,
          next_part_id: index < series.parts.length - 1 ? series.parts[index + 1].part_id : null,
        });
        setIsCompleted(part.is_completed === true);
        setLoading(false);

        startRequestRef.current = startPart(seriesId, partId).catch(() => undefined);
        await startRequestRef.current;
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Could not load this part.');
        setLoading(false);
      }
    };

    void load();

    return () => { cancelled = true; };
  }, [seriesId, partId]);

  const applyCompleted = useCallback(async (next: boolean): Promise<boolean> => {
    if (!seriesId || !partId || isSavingRef.current) return false;

    isSavingRef.current = true;
    setIsCompleted(next);
    setIsSaving(true);
    setActionError(null);

    try {
      await startRequestRef.current;
      await completePart(seriesId, partId, next);
      return true;
    } catch {
      setIsCompleted(!next);
      setActionError(SAVE_PROGRESS_ERROR);
      return false;
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  }, [seriesId, partId]);

  // "Next Chapter" and "Complete Series" both mean the member finished this
  // Part. Without this, a video Part that never scrolls to the bottom is
  // never marked complete and the Journey's progress never moves.
  const handleCompleteAndNavigate = useCallback(async (path: string) => {
    if (isSavingRef.current) return;
    if (!isCompleted) {
      const saved = await applyCompleted(true);
      if (!saved) return;
    }
    navigate(path);
  }, [isCompleted, applyCompleted, navigate]);

  // Scroll position drives the reading bar only. The progress API tracks
  // completion per Part and nothing finer, so there is no endpoint to
  // persist a scroll offset or a media timestamp against.
  const handleScroll = useCallback(() => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight <= 0) return;

    const progressPercent = Math.min(100, Math.max(0, Math.round((window.scrollY / totalHeight) * 100)));
    setReadProgress(progressPercent);

    if (progressPercent >= 95 && !isCompleted && !isSaving) {
      void applyCompleted(true);
    }
  }, [isCompleted, isSaving, applyCompleted]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  const handleToggleCompleted = () => {
    void applyCompleted(!isCompleted);
  };

  return {
    chapter,
    loading,
    error,
    readProgress,
    isCompleted,
    isSaving,
    actionError,
    contentContainerRef,
    videoPlayerRef,
    handleToggleCompleted,
    handleCompleteAndNavigate,
  };
};
