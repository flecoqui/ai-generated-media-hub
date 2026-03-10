'use client';

import Image from 'next/image';
import { MdOpenInFull } from 'react-icons/md';
import type { MediaItem } from '@/lib/media-types';
import { useSettings } from '../settings/SettingsProvider';

interface PhotoCardProps {
  photo: MediaItem;
  index: number;
  onOpen: (index: number) => void;
}

export function PhotoCard({ photo, index, onOpen }: PhotoCardProps) {
  const imageSrc = photo.imageUrl ?? photo.url;
  const { t } = useSettings();
  const titleText = photo.titleKey ? t(photo.titleKey, undefined, photo.title) : photo.title;
  const descriptionText = photo.descriptionKey
    ? t(photo.descriptionKey, undefined, photo.description ?? '')
    : photo.description;

  return (
    <article className="media-card" role="listitem" data-testid="photo-card">
      <div className="w-100">
        <Image
          src={imageSrc}
          alt={titleText}
          width={320}
          height={200}
          className="media-card__image"
        />
      </div>
      <div className="d-flex flex-column align-items-center gap-2">
        <h3 className="h5 mb-1">{titleText}</h3>
        {descriptionText ? (
          <p className="text-secondary small mb-0">{descriptionText}</p>
        ) : null}
      </div>
      <button
        type="button"
        className="media-card__cta"
        onClick={() => onOpen(index)}
        aria-label={t('buttons.open', { title: titleText }, `Open ${titleText}`)}
        data-testid="photo-card-open"
      >
        <MdOpenInFull aria-hidden />
      </button>
    </article>
  );
}
