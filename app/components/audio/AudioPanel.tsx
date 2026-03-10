'use client';

import Image from 'next/image';
import { MdDownload, MdPause, MdPlayArrow, MdStop } from 'react-icons/md';
import type { MediaItem } from '@/lib/media-types';
import { useSettings } from '../settings/SettingsProvider';
import { AudioProgressBar } from './AudioProgressBar';
import { useAudioController } from './useAudioController';

interface AudioPanelProps {
  item: MediaItem;
}

const STATUS_LABELS = {
  idle: 'Ready to play',
  loading: 'Loading audio…',
  playing: 'Now playing',
  paused: 'Paused',
  stopped: 'Stopped',
  ended: 'Playback finished',
  error: 'Playback error',
} as const;

export function AudioPanel({ item }: AudioPanelProps) {
  const {
    audioRef,
    status,
    progress,
    formattedCurrentTime,
    formattedDuration,
    play,
    pause,
    stop,
  } = useAudioController(item.url);
  const { t } = useSettings();

  const poster = item.imageUrl ?? '/content/images/audios.svg';
  const durationLabel = item.duration ?? formattedDuration;
  const statusLabel = t(`status.audio.${status}`, undefined, STATUS_LABELS[status]);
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
    <article className="audio-panel" data-testid="audio-panel" data-status={status}>
      <div className="audio-panel__layout">
        <div className="audio-panel__poster">
          <Image
            src={poster}
            alt={titleText}
            width={160}
            height={160}
            className="audio-panel__poster-image"
            priority={false}
          />
        </div>
        <div className="audio-panel__body">
          <header className="audio-panel__header">
            <h2 className="h4 mb-1">{titleText}</h2>
            {descriptionText ? (
              <p className="text-secondary mb-2">{descriptionText}</p>
            ) : null}
          </header>

          <div className="audio-panel__actions" role="group" aria-label={controlsLabel}>
            <button
              type="button"
              className="audio-panel__action"
              onClick={play}
              disabled={isPlaying || isLoading}
              aria-label={t('buttons.play')}
              data-testid="audio-play"
            >
              <MdPlayArrow aria-hidden />
            </button>
            <button
              type="button"
              className="audio-panel__action"
              onClick={pause}
              disabled={!canPause}
              aria-label={t('buttons.pause')}
              data-testid="audio-pause"
            >
              <MdPause aria-hidden />
            </button>
            <button
              type="button"
              className="audio-panel__action"
              onClick={stop}
              disabled={!canStop}
              aria-label={t('buttons.stop')}
              data-testid="audio-stop"
            >
              <MdStop aria-hidden />
            </button>
            <a
              href={item.url}
              download
              className="audio-panel__action audio-panel__action--download"
              aria-label={t('buttons.download')}
              data-testid="audio-download"
            >
              <MdDownload aria-hidden />
            </a>
          </div>

          <AudioProgressBar
            progress={progress}
            currentTimeLabel={formattedCurrentTime}
            durationLabel={durationLabel}
          />

          <div className="audio-panel__status" aria-live="polite" data-testid="audio-status">
            {statusLabel}
          </div>
        </div>
      </div>
      <audio ref={audioRef} src={item.url} preload="metadata" hidden />
    </article>
  );
}
