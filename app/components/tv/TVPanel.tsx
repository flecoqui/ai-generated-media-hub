'use client';

import Image from 'next/image';
import {
  MdFullscreen,
  MdFullscreenExit,
  MdPause,
  MdPlayArrow,
  MdStop,
  MdVideocam,
} from 'react-icons/md';
import type { MediaItem } from '@/lib/media-types';
import { useSettings } from '../settings/SettingsProvider';
import { useTVController } from './useTVController';

interface TVPanelProps {
  item: MediaItem;
}

const STATUS_LABELS = {
  idle: 'Ready to stream',
  loading: 'Connecting…',
  playing: 'Live now',
  paused: 'Paused',
  stopped: 'Stopped',
  error: 'Stream unavailable',
} as const;

export function TVPanel({ item }: TVPanelProps) {
  const { videoRef, status, isFullscreen, play, pause, stop, toggleFullscreen } =
    useTVController(item.url);
  const { t } = useSettings();

  const poster = item.imageUrl ?? '/content/images/tvchannels.svg';
  const statusLabel = t(`status.tv.${status}`, undefined, STATUS_LABELS[status]);
  const titleText = item.titleKey ? t(item.titleKey, undefined, item.title) : item.title;
  const descriptionText = item.descriptionKey
    ? t(item.descriptionKey, undefined, item.description ?? '')
    : item.description;

  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';
  const canPause = status === 'playing';
  const canStop = status === 'playing' || status === 'paused' || status === 'loading';
  const controlsLabel = t('media.controls', { title: titleText }, `${titleText} controls`);

  return (
    <article className="tv-panel" data-testid="tv-panel" data-status={status}>
      <div className="tv-panel__layout">
        <div className="tv-panel__player">
          <div className="tv-panel__surface" data-testid="tv-surface">
            <video
              ref={videoRef}
              poster={poster}
              preload="none"
              playsInline
              className="tv-panel__video"
              data-testid="tv-video"
            />
            <div className="tv-panel__live-indicator" aria-hidden="true">
              <span className="tv-panel__live-dot" />
              <span>{t('tv.liveBadge')}</span>
            </div>
            <button
              type="button"
              className="tv-panel__play-overlay"
              onClick={isPlaying ? pause : play}
              disabled={isLoading}
              aria-label={isPlaying ? t('buttons.pause') : t('buttons.play')}
              data-testid="tv-overlay-toggle"
            >
              {isPlaying ? <MdPause aria-hidden /> : <MdPlayArrow aria-hidden />}
            </button>
          </div>
        </div>
        <div className="tv-panel__body">
          <header className="tv-panel__header">
            <h2 className="h4 mb-1">{titleText}</h2>
            {descriptionText ? (
              <p className="text-secondary mb-2">{descriptionText}</p>
            ) : null}
            <div className="tv-panel__badge" data-testid="tv-badge">
              <MdVideocam aria-hidden />
              <span>{t('tv.liveBadge')}</span>
            </div>
          </header>

          <div className="tv-panel__actions" role="group" aria-label={controlsLabel}>
            <button
              type="button"
              className="tv-panel__action"
              onClick={play}
              disabled={isPlaying || isLoading}
              aria-label={t('buttons.play')}
              data-testid="tv-play"
            >
              <MdPlayArrow aria-hidden />
            </button>
            <button
              type="button"
              className="tv-panel__action"
              onClick={pause}
              disabled={!canPause}
              aria-label={t('buttons.pause')}
              data-testid="tv-pause"
            >
              <MdPause aria-hidden />
            </button>
            <button
              type="button"
              className="tv-panel__action"
              onClick={stop}
              disabled={!canStop}
              aria-label={t('buttons.stop')}
              data-testid="tv-stop"
            >
              <MdStop aria-hidden />
            </button>
            <button
              type="button"
              className="tv-panel__action"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t('buttons.fullscreenExit') : t('buttons.fullscreenEnter')}
              data-testid="tv-fullscreen"
            >
              {isFullscreen ? <MdFullscreenExit aria-hidden /> : <MdFullscreen aria-hidden />}
            </button>
          </div>

          <div className="tv-panel__status" aria-live="polite" data-testid="tv-status">
            {statusLabel}
          </div>
        </div>
      </div>
    </article>
  );
}
