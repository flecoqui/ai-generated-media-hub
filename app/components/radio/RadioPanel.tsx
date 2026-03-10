'use client';

import Image from 'next/image';
import { MdPause, MdPlayArrow, MdRadio, MdStop } from 'react-icons/md';
import type { MediaItem } from '@/lib/media-types';
import { useSettings } from '../settings/SettingsProvider';
import { useRadioController } from './useRadioController';

interface RadioPanelProps {
  item: MediaItem;
}

const STATUS_LABELS = {
  idle: 'Ready to stream',
  loading: 'Connecting…',
  playing: 'Live',
  paused: 'Paused',
  stopped: 'Stopped',
  error: 'Stream unavailable',
} as const;

export function RadioPanel({ item }: RadioPanelProps) {
  const { audioRef, status, play, pause, stop } = useRadioController(item.url);
  const { t } = useSettings();

  const poster = item.imageUrl ?? '/content/images/radios.svg';
  const statusLabel = t(`status.radio.${status}`, undefined, STATUS_LABELS[status]);
  const titleText = item.titleKey ? t(item.titleKey, undefined, item.title) : item.title;
  const descriptionText = item.descriptionKey
    ? t(item.descriptionKey, undefined, item.description ?? '')
    : item.description;

  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';
  const canPause = status === 'playing';
  const canStop = status === 'playing' || status === 'paused';
  const controlsLabel = t('media.controls', { title: titleText }, `${titleText} controls`);

  return (
    <article className="radio-panel" data-testid="radio-panel" data-status={status}>
      <div className="radio-panel__layout">
        <div className="radio-panel__poster">
          <Image
            src={poster}
            alt={titleText}
            width={140}
            height={140}
            className="radio-panel__poster-image"
          />
        </div>
        <div className="radio-panel__body">
          <header className="radio-panel__header">
            <h2 className="h4 mb-1">{titleText}</h2>
            {descriptionText ? (
              <p className="text-secondary mb-2">{descriptionText}</p>
            ) : null}
            <div className="radio-panel__badge" data-testid="radio-badge">
              <MdRadio aria-hidden />
              <span>{t('radio.liveBadge')}</span>
            </div>
          </header>

          <div className="radio-panel__actions" role="group" aria-label={controlsLabel}>
            <button
              type="button"
              className="radio-panel__action"
              onClick={play}
              disabled={isPlaying || isLoading}
              aria-label={t('buttons.play')}
              data-testid="radio-play"
            >
              <MdPlayArrow aria-hidden />
            </button>
            <button
              type="button"
              className="radio-panel__action"
              onClick={pause}
              disabled={!canPause}
              aria-label={t('buttons.pause')}
              data-testid="radio-pause"
            >
              <MdPause aria-hidden />
            </button>
            <button
              type="button"
              className="radio-panel__action"
              onClick={stop}
              disabled={!canStop}
              aria-label={t('buttons.stop')}
              data-testid="radio-stop"
            >
              <MdStop aria-hidden />
            </button>
          </div>

          <div className="radio-panel__status" aria-live="polite" data-testid="radio-status">
            {statusLabel}
          </div>
        </div>
      </div>
      <audio ref={audioRef} src={item.url} preload="none" hidden />
    </article>
  );
}
