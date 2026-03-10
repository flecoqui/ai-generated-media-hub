'use client';

import { useSettings } from '../settings/SettingsProvider';

interface VideoProgressBarProps {
  progress: number;
  buffered: number;
  currentTimeLabel: string;
  durationLabel: string;
}

export function VideoProgressBar({
  progress,
  buffered,
  currentTimeLabel,
  durationLabel,
}: VideoProgressBarProps) {
  const safeProgress = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const progressValue = Math.round(safeProgress * 100);
  const safeBuffered = Number.isFinite(buffered) ? Math.min(1, Math.max(0, buffered)) : 0;
  const bufferedValue = Math.max(progressValue, Math.round(safeBuffered * 100));
  const { t } = useSettings();
  const progressLabel = t(
    'media.progress',
    { current: currentTimeLabel, duration: durationLabel },
    `${currentTimeLabel} / ${durationLabel}`,
  );

  return (
    <div className="video-progress" data-testid="video-progress">
      <div
        className="video-progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressValue}
        aria-valuetext={progressLabel}
      >
        <div className="video-progress__buffer" style={{ width: `${bufferedValue}%` }} />
        <div className="video-progress__fill" style={{ width: `${progressValue}%` }} />
      </div>
      <div className="video-progress__time">
        <span>{currentTimeLabel}</span>
        <span>{durationLabel}</span>
      </div>
    </div>
  );
}
