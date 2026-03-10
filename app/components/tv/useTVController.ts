'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { MediaPlayerClass } from 'dashjs';

export type TVStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'stopped' | 'error';

export interface TVController {
  videoRef: RefObject<HTMLVideoElement>;
  status: TVStatus;
  isFullscreen: boolean;
  play: () => Promise<void>;
  pause: () => void;
  stop: () => void;
  toggleFullscreen: () => Promise<void>;
}

type StreamKind = 'hls' | 'dash' | 'progressive';

interface HlsController {
  loadSource: (url: string) => void;
  startLoad: () => void;
  stopLoad: () => void;
  destroy: () => void;
  attachMedia: (video: HTMLVideoElement) => void;
  on: (event: string, listener: (...args: any[]) => void) => void;
  off: (event: string, listener: (...args: any[]) => void) => void;
}

interface ActiveController {
  video: HTMLVideoElement | null;
  pause: () => void;
}

let activeController: ActiveController | null = null;

function ensureExclusivePlayback(video: HTMLVideoElement, pause: () => void) {
  if (activeController?.video && activeController.video !== video) {
    try {
      activeController.pause();
    } catch (error) {
      console.error('[useTVController] Failed to pause previous stream', error);
    }
  }

  activeController = { video, pause };
}

function clearActiveController(video: HTMLVideoElement | null) {
  if (activeController?.video === video) {
    activeController = null;
  }
}

function inferStreamKind(url: string): StreamKind {
  const base = url.split('?')[0]?.toLowerCase() ?? '';
  if (base.endsWith('.m3u8')) {
    return 'hls';
  }
  if (base.endsWith('.mpd')) {
    return 'dash';
  }
  return 'progressive';
}

function isFullscreen(target?: Element | null) {
  if (!document.fullscreenElement) {
    return false;
  }
  if (!target) {
    return true;
  }
  return document.fullscreenElement === target;
}

async function enterFullscreen(element: HTMLVideoElement) {
  if (!element.requestFullscreen) {
    return;
  }
  try {
    await element.requestFullscreen();
  } catch (error) {
    console.error('[useTVController] Failed to enter fullscreen', error);
  }
}

async function exitFullscreen() {
  if (!document.fullscreenElement) {
    return;
  }
  try {
    await document.exitFullscreen();
  } catch (error) {
    console.error('[useTVController] Failed to exit fullscreen', error);
  }
}

export function useTVController(source: string): TVController {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsController | null>(null);
  const dashRef = useRef<MediaPlayerClass | null>(null);
  const stopRequestedRef = useRef(false);
  const [status, setStatus] = useState<TVStatus>('idle');
  const [isFullscreenActive, setIsFullscreenActive] = useState(false);

  const streamKind = useMemo(() => inferStreamKind(source), [source]);

  const cleanupPlayers = useCallback(() => {
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    if (dashRef.current) {
      try {
        dashRef.current.reset();
      } catch (error) {
        console.error('[useTVController] Failed to reset DASH player', error);
      }
      dashRef.current = null;
    }
    stopRequestedRef.current = false;
  }, []);

  const hasLoadedSourceRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    cleanupPlayers();
    video.pause();
    video.removeAttribute('src');
    video.load();
    setStatus('idle');
    hasLoadedSourceRef.current = false;

    return () => {
      clearActiveController(video);
      cleanupPlayers();
    };
  }, [cleanupPlayers, source, streamKind]);

  const prepareHls = useCallback(
    async (target: HTMLVideoElement): Promise<'native' | 'unsupported' | 'hls.js'> => {
      try {
        const { default: Hls } = await import('hls.js');
        if (!Hls.isSupported()) {
          if (target.canPlayType('application/vnd.apple.mpegurl')) {
            return 'native' as const;
          }

          console.error('[useTVController] HLS not supported in this environment');
          setStatus('error');
          return 'unsupported' as const;
    }

    const hls = new Hls({ lowLatencyMode: true, enableWorker: true });
    hlsRef.current = hls;
        hls.attachMedia(target);
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data?.fatal) {
            console.error('[useTVController] Fatal HLS error', data);
            setStatus('error');
          }
        });

        await new Promise<void>((resolve) => {
          const handleAttach = () => {
            hls.off(Hls.Events.MEDIA_ATTACHED, handleAttach);
            resolve();
          };
          hls.on(Hls.Events.MEDIA_ATTACHED, handleAttach);
        });

        return 'hls.js' as const;
      } catch (error) {
        console.error('[useTVController] Failed to load hls.js', error);
        setStatus('error');
        return 'unsupported' as const;
      }
    },
    [setStatus],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return undefined;
    }

    const handlePlay = () => setStatus('playing');
    const handlePause = () => {
      if (stopRequestedRef.current) {
        stopRequestedRef.current = false;
        setStatus('stopped');
        return;
      }
      setStatus('paused');
      clearActiveController(video);
    };
    const handleWaiting = () => setStatus('loading');
    const handleCanPlay = () => setStatus('paused');
    const handleError = () => setStatus('error');

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const video = videoRef.current;
      setIsFullscreenActive(isFullscreen(video));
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

    stopRequestedRef.current = false;

    try {
      ensureExclusivePlayback(video, pause);

      if (streamKind === 'hls') {
        if (!hasLoadedSourceRef.current) {
          let mode: 'native' | 'unsupported' | 'hls.js' = 'hls.js';
          let controller = hlsRef.current;

          if (!controller) {
            mode = await prepareHls(video);
            if (mode === 'unsupported') {
              return;
            }
            controller = hlsRef.current;
          }

          if (mode === 'native') {
            video.src = source;
            video.load();
          } else {
            if (!controller) {
              return;
            }
            controller.loadSource(source);
          }

          hasLoadedSourceRef.current = true;
        } else if (hlsRef.current) {
          hlsRef.current.startLoad();
        }
      } else if (streamKind === 'dash') {
        if (!dashRef.current && !hasLoadedSourceRef.current) {
          try {
            const dashjsModule = await import('dashjs');
            const dashjsLib = dashjsModule.default ?? dashjsModule;
            const player = dashjsLib.MediaPlayer().create();
            player.updateSettings({
              streaming: {
                lowLatencyEnabled: true,
                abr: {
                  autoSwitchBitrate: {
                    audio: true,
                    video: true,
                  },
                },
              },
            });
            player.initialize(video, source, false);
            player.on(dashjsLib.MediaPlayer.events.ERROR, (evt: unknown) => {
              console.error('[useTVController] DASH error', evt);
              setStatus('error');
            });
            dashRef.current = player;
            hasLoadedSourceRef.current = true;
          } catch (error) {
            console.error('[useTVController] Failed to load dash.js', error);
            setStatus('error');
            return;
          }
        }
      } else {
        if (!hasLoadedSourceRef.current) {
          video.src = source;
          video.load();
          hasLoadedSourceRef.current = true;
        }
      }

      setStatus('loading');

      if (hlsRef.current) {
        hlsRef.current.startLoad();
      }
      if (dashRef.current) {
        dashRef.current.play();
      }

      const playPromise = video.play();
      if (playPromise) {
        await playPromise;
      }
    } catch (error) {
      console.error('[useTVController] Failed to start stream', error);
      setStatus('error');
    }
  }, []);

  const pause = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    stopRequestedRef.current = false;

    if (dashRef.current) {
      dashRef.current.pause();
    }

    video.pause();

    clearActiveController(video);
  }, []);

  const stop = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    stopRequestedRef.current = true;

    if (streamKind === 'hls' && hlsRef.current) {
      hlsRef.current.stopLoad();
    }

    if (streamKind === 'dash' && dashRef.current) {
      dashRef.current.pause();
    }

    const wasPaused = video.paused;
    video.pause();

    if (streamKind === 'progressive') {
      video.currentTime = 0;
      video.load();
    }

    if (isFullscreen(video)) {
      void exitFullscreen();
    }

    setStatus('stopped');
    clearActiveController(video);

    if (wasPaused) {
      stopRequestedRef.current = false;
    }
  }, [streamKind]);

  const toggleFullscreen = useCallback(async () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    if (isFullscreen(video)) {
      await exitFullscreen();
      return;
    }

    await enterFullscreen(video);
  }, []);

  return useMemo(
    () => ({
      videoRef,
      status,
      isFullscreen: isFullscreenActive,
      play,
      pause,
      stop,
      toggleFullscreen,
    }),
    [isFullscreenActive, pause, play, status, stop, toggleFullscreen],
  );
}
