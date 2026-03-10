'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

type PlaybackListener = (playingId: symbol) => void;

const playbackListeners = new Set<PlaybackListener>();

function subscribeToPlayback(listener: PlaybackListener): () => void {
  playbackListeners.add(listener);
  return () => {
    playbackListeners.delete(listener);
  };
}

function notifyPlaybackStarted(playingId: symbol): void {
  playbackListeners.forEach((listener) => listener(playingId));
}

export type RadioStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'stopped' | 'error';

export interface RadioController {
  audioRef: RefObject<HTMLAudioElement>;
  status: RadioStatus;
  isMuted: boolean;
  play: () => Promise<void>;
  pause: () => void;
  stop: () => void;
}

export function useRadioController(source: string): RadioController {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [status, setStatus] = useState<RadioStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const instanceIdRef = useRef<symbol>();

  if (!instanceIdRef.current) {
    instanceIdRef.current = Symbol('radio-controller');
  }

  const instanceId = instanceIdRef.current;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.pause();
    audio.currentTime = 0;
    audio.src = source;
    audio.dataset.streamSource = source;
    setStatus('idle');
  }, [source]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return undefined;
    }

    const handlePlay = () => {
      setStatus('playing');
    };

    const handlePause = () => {
      setStatus('paused');
    };

    const handleWaiting = () => {
      setStatus('loading');
    };

    const handleCanPlay = () => {
      setStatus('paused');
    };

    const handleError = () => {
      setStatus('error');
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    try {
      notifyPlaybackStarted(instanceId);
      setStatus('loading');
      let needsLoad = false;
      if (audio.dataset.streamSource !== source) {
        audio.src = source;
        audio.dataset.streamSource = source;
        needsLoad = true;
      } else if (audio.readyState === 0) {
        needsLoad = true;
      }
      if (needsLoad) {
        audio.load();
      }
      const playPromise = audio.play();
      if (playPromise) {
        await playPromise;
      }
    } catch (error) {
      console.error('[useRadioController] Failed to start stream', error);
      setStatus('error');
    }
  }, [instanceId, source]);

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
    if (audio.dataset.streamSource !== source) {
      audio.src = source;
      audio.dataset.streamSource = source;
    }
    audio.load();
    setStatus('stopped');
  }, [source]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    return subscribeToPlayback((playingId) => {
      if (playingId === instanceId) {
        return;
      }
      stop();
    });
  }, [instanceId, stop]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const handleVolumeChange = () => {
      setIsMuted(audio.muted);
    };

    audio.addEventListener('volumechange', handleVolumeChange);
    return () => {
      audio.removeEventListener('volumechange', handleVolumeChange);
    };
  }, []);

  const controller = useMemo<RadioController>(
    () => ({
      audioRef,
      status,
      isMuted,
      play,
      pause,
      stop,
    }),
    [isMuted, pause, play, status, stop],
  );

  return controller;
}
