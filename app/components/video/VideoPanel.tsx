'use client';

import Image from 'next/image';
import {
  MdDownload,
  MdFullscreen,
  MdFullscreenExit,
  MdPause,
  MdPlayArrow,
  MdStop,
} from 'react-icons/md';
import type { MediaItem } from '@/lib/media-types';
import { useSettings } from '../settings/SettingsProvider';
import { VideoProgressBar } from './VideoProgressBar';
import { useVideoController } from './useVideoController';

interface VideoPanelProps {
  item: MediaItem;
}

const STATUS_LABELS = {
  idle: 'Ready to play',
  loading: 'Loading video…',
  playing: 'Now playing',
  paused: 'Paused',
  stopped: 'Stopped',
  ended: 'Playback finished',
  error: 'Playback error',
} as const;

export function VideoPanel({ item }: VideoPanelProps) {
  const {
    videoRef,
    status,
    progress,
    buffered,
    formattedCurrentTime,
    formattedDuration,
    isFullscreen,
    play,
    pause,
    stop,
    toggleFullscreen,
  } = useVideoController(item.url);
  const { t } = useSettings();

  const poster = item.imageUrl ?? '/content/images/videos.svg';
  const durationLabel = item.duration ?? formattedDuration;
  const statusLabel = t(`status.video.${status}`, undefined, STATUS_LABELS[status]);
  const titleText = item.titleKey ? t(item.titleKey, undefined, item.title) : item.title;
  const descriptionText = item.descriptionKey
    ? t(item.descriptionKey, undefined, item.description ?? '')
    : item.description;

  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';
  const canPause = status === 'playing';
  const canStop = status === 'playing' || status === 'paused' || status === 'ended';
  const controlsLabel = t('media.controls', { title: titleText }, `${titleText} controls`);

  return (
    <article
      className="video-panel"
      data-testid="video-panel"
      data-status={status}
      data-fullscreen={isFullscreen}
    >
      <div className="video-panel__layout">
        <div className="video-panel__player">
          <div className="video-panel__surface" data-testid="video-surface">
            <video
              ref={videoRef}
              src={item.url}
              preload="metadata"
              poster={poster}
              playsInline
              className="video-panel__video"
            />
            <button
              type="button"
              className="video-panel__play-overlay"
              onClick={isPlaying ? pause : play}
              aria-label={isPlaying ? t('buttons.pause') : t('buttons.play')}
              data-testid="video-overlay-toggle"
            >
              {isPlaying ? <MdPause aria-hidden /> : <MdPlayArrow aria-hidden />}
            </button>
          </div>
        </div>
        <div className="video-panel__body">
          <header className="video-panel__header">
            <h2 className="h4 mb-1">{titleText}</h2>
            {descriptionText ? (
              <p className="text-secondary mb-2">{descriptionText}</p>
            ) : null}
          </header>

          <div className="video-panel__actions" role="group" aria-label={controlsLabel}>
            <button
              type="button"
              className="video-panel__action"
              onClick={play}
              disabled={isPlaying || isLoading}
              aria-label={t('buttons.play')}
              data-testid="video-play"
            >
              <MdPlayArrow aria-hidden />
            </button>
            <button
              type="button"
              className="video-panel__action"
              onClick={pause}
              disabled={!canPause}
              aria-label={t('buttons.pause')}
              data-testid="video-pause"
            >
              <MdPause aria-hidden />
            </button>
            <button
              type="button"
              className="video-panel__action"
              onClick={stop}
              disabled={!canStop}
              aria-label={t('buttons.stop')}
              data-testid="video-stop"
            >
              <MdStop aria-hidden />
            </button>
            <button
              type="button"
              className="video-panel__action"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t('buttons.fullscreenExit') : t('buttons.fullscreenEnter')}
              data-testid="video-fullscreen"
            >
              {isFullscreen ? <MdFullscreenExit aria-hidden /> : <MdFullscreen aria-hidden />}
            </button>
            <a
              href={item.url}
              download
              className="video-panel__action video-panel__action--download"
              aria-label={t('buttons.download')}
              data-testid="video-download"
            >
              <MdDownload aria-hidden />
            </a>
          </div>

          <VideoProgressBar
            progress={progress}
            buffered={buffered}
            currentTimeLabel={formattedCurrentTime}
            durationLabel={durationLabel}
          />

          <div className="video-panel__status" aria-live="polite" data-testid="video-status">
            {statusLabel}
          </div>
        </div>
      </div>
    </article>
  );
}
