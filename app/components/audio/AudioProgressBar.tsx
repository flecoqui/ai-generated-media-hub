'use client';

import { useSettings } from '../settings/SettingsProvider';

interface AudioProgressBarProps {
  progress: number;
  currentTimeLabel: string;
  durationLabel: string;
}

export function AudioProgressBar({ progress, currentTimeLabel, durationLabel }: AudioProgressBarProps) {
  const safeProgress = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const progressValue = Math.round(safeProgress * 100);
  const { t } = useSettings();
  const progressLabel = t(
    'media.progress',
    { current: currentTimeLabel, duration: durationLabel },
    `${currentTimeLabel} / ${durationLabel}`,
  );

  return (
    <div className="audio-progress" data-testid="audio-progress">
      <div
        className="audio-progress__track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressValue}
        aria-valuetext={progressLabel}
      >
        <div className="audio-progress__fill" style={{ width: `${progressValue}%` }} />
      </div>
      <div className="audio-progress__time">
        <span>{currentTimeLabel}</span>
        <span>{durationLabel}</span>
      </div>
    </div>
  );
}
