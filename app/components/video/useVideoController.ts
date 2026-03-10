'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { enterFullscreen, exitFullscreen, isFullscreenActive } from './fullscreen';

export type VideoStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'stopped'
  | 'ended'
  | 'error';

export interface VideoController {
  videoRef: RefObject<HTMLVideoElement>;
  status: VideoStatus;
  currentTime: number;
  duration: number;
  progress: number;
  buffered: number;
  formattedCurrentTime: string;
  formattedDuration: string;
  isFullscreen: boolean;
  play: () => Promise<void>;
  pause: () => void;
  stop: () => void;
  toggleFullscreen: () => Promise<void>;
  exitFullscreen: () => Promise<void>;
}

function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const safeSeconds = Math.floor(seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60)
    .toString()
    .padStart(2, '0');
  const remainder = (safeSeconds % 60).toString().padStart(2, '0');
  if (hours > 0) {
    const hourLabel = hours.toString().padStart(2, '0');
    return `${hourLabel}:${minutes}:${remainder}`;
  }
  return `${minutes}:${remainder}`;
}

export function useVideoController(source: string): VideoController {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<VideoStatus>('idle');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    video.pause();
    video.currentTime = 0;
    setStatus('idle');
    setCurrentTime(0);
    setDuration(0);
    setBufferedEnd(0);
    video.load();
  }, [source]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return undefined;
    }

    const updateDuration = () => {
      if (!Number.isNaN(video.duration)) {
        setDuration(video.duration);
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    const handleProgress = () => {
      try {
        const buffer = video.buffered;
        if (buffer.length > 0) {
          setBufferedEnd(buffer.end(buffer.length - 1));
        }
      } catch (error) {
        console.warn('[useVideoController] Failed to read buffer', error);
      }
    };

    const handlePlay = () => {
      setStatus('playing');
    };

    const handlePause = () => {
      setStatus((previous) => {
        if (previous === 'stopped' || previous === 'ended' || previous === 'error') {
          return previous;
        }
        return video.currentTime === 0 ? 'stopped' : 'paused';
      });
    };

    const handleWaiting = () => {
      setStatus('loading');
    };

    const handleCanPlay = () => {
      setStatus((previous) => (previous === 'loading' ? 'paused' : previous));
    };

    const handleEnded = () => {
      setCurrentTime(video.duration);
      setStatus('ended');
    };

    const handleError = () => {
      setStatus('error');
    };

    video.addEventListener('loadedmetadata', updateDuration);
    video.addEventListener('durationchange', updateDuration);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('progress', handleProgress);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadedmetadata', updateDuration);
      video.removeEventListener('durationchange', updateDuration);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('progress', handleProgress);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const video = videoRef.current;
      setIsFullscreen(isFullscreenActive(video ?? undefined));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const play = useCallback(async () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    try {
      setStatus((previous) => (previous === 'playing' ? previous : 'loading'));
      const playPromise = video.play();
      if (playPromise) {
        await playPromise;
      }
      setStatus('playing');
    } catch (error) {
      console.error('[useVideoController] Failed to play video', error);
      setStatus('error');
    }
  }, []);

  const pause = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    video.pause();
    setStatus('paused');
  }, []);

  const stop = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    video.pause();
    video.currentTime = 0;
    setCurrentTime(0);
    setStatus('stopped');
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    if (isFullscreenActive(video)) {
      await exitFullscreen();
      return;
    }

    await enterFullscreen(video);
  }, []);

  const exitFullscreenHandler = useCallback(async () => {
    await exitFullscreen();
  }, []);

  const progress = useMemo(() => {
    if (!Number.isFinite(duration) || duration <= 0) {
      return 0;
    }
    return Math.min(1, Math.max(0, currentTime / duration));
  }, [currentTime, duration]);

  const buffered = useMemo(() => {
    if (!Number.isFinite(duration) || duration <= 0) {
      return 0;
    }
    return Math.min(1, Math.max(0, bufferedEnd / duration));
  }, [bufferedEnd, duration]);

  const formattedCurrentTime = useMemo(() => formatSeconds(currentTime), [currentTime]);
  const formattedDuration = useMemo(() => formatSeconds(duration), [duration]);

  return {
    videoRef,
    status,
    currentTime,
    duration,
    progress,
    buffered,
    formattedCurrentTime,
    formattedDuration,
    isFullscreen,
    play,
    pause,
    stop,
    toggleFullscreen,
    exitFullscreen: exitFullscreenHandler,
  };
}
