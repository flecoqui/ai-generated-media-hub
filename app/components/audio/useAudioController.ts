'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

export type AudioStatus =
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'stopped'
  | 'ended'
  | 'error';

export interface AudioController {
  audioRef: RefObject<HTMLAudioElement>;
  status: AudioStatus;
  currentTime: number;
  duration: number;
  progress: number;
  formattedCurrentTime: string;
  formattedDuration: string;
  play: () => Promise<void>;
  pause: () => void;
  stop: () => void;
}

function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const safeSeconds = Math.floor(seconds);
  const minutes = Math.floor(safeSeconds / 60)
    .toString()
    .padStart(2, '0');
  const remainder = (safeSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remainder}`;
}

export function useAudioController(source: string): AudioController {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [status, setStatus] = useState<AudioStatus>('idle');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.pause();
    audio.currentTime = 0;
    setStatus('idle');
    setCurrentTime(0);
    setDuration(0);
    // Reset the element to pick up the new source immediately.
    audio.load();
  }, [source]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return undefined;
    }

    const handleLoadedMetadata = () => {
      if (!Number.isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleDurationChange = () => {
      if (!Number.isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handlePlay = () => {
      setStatus('playing');
    };

    const handlePause = () => {
      setStatus((previous) => {
        if (previous === 'stopped' || previous === 'ended' || previous === 'error') {
          return previous;
        }
        return audio.currentTime === 0 ? 'stopped' : 'paused';
      });
    };

    const handleWaiting = () => {
      setStatus('loading');
    };

    const handleCanPlay = () => {
      setStatus((previous) => (previous === 'loading' ? 'paused' : previous));
    };

    const handleEnded = () => {
      setCurrentTime(audio.duration);
      setStatus('ended');
    };

    const handleError = () => {
      setStatus('error');
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    try {
      setStatus((previous) => (previous === 'playing' ? previous : 'loading'));
      const playPromise = audio.play();
      if (playPromise) {
        await playPromise;
      }
      setStatus('playing');
    } catch (error) {
      console.error('[useAudioController] Failed to play audio', error);
      setStatus('error');
    }
  }, []);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.pause();
    setStatus('paused');
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.pause();
    audio.currentTime = 0;
    setCurrentTime(0);
    setStatus('stopped');
  }, []);

  const progress = useMemo(() => {
    if (!Number.isFinite(duration) || duration <= 0) {
      return 0;
    }
    return Math.min(1, Math.max(0, currentTime / duration));
  }, [currentTime, duration]);

  const formattedCurrentTime = useMemo(() => formatSeconds(currentTime), [currentTime]);
  const formattedDuration = useMemo(() => formatSeconds(duration), [duration]);

  return {
    audioRef,
    status,
    currentTime,
    duration,
    progress,
    formattedCurrentTime,
    formattedDuration,
    play,
    pause,
    stop,
  };
}
