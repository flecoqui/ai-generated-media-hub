'use client';

import { memo } from 'react';
import type { MediaItem } from '@/lib/media-types';
import { useSettings } from '../settings/SettingsProvider';
import { PhotoCard } from './PhotoCard';
import { PhotoViewer } from './PhotoViewer';
import { usePhotoCarousel } from './usePhotoCarousel';

interface PhotoGalleryProps {
  photos: MediaItem[];
  heading?: string;
  headingKey?: string;
}

function PhotoGalleryComponent({ photos, heading, headingKey }: PhotoGalleryProps) {
  const { t } = useSettings();
  const { isOpen, currentIndex, currentPhoto, open, close, goNext, goPrev } = usePhotoCarousel(
    photos,
  );

  if (photos.length === 0) {
    return null;
  }

  return (
    <section className="container py-5" aria-label="Photo gallery">
      {heading || headingKey ? (
        <header className="mb-4 text-center">
          <h2 className="fw-bold text-uppercase">
            {headingKey ? t(headingKey, undefined, heading) : heading}
          </h2>
          <p className="text-secondary mb-0">
            {photos.length} photo{photos.length > 1 ? 's' : ''}
          </p>
        </header>
      ) : null}
      <div className="media-grid" role="list" data-testid="photo-gallery-grid">
        {photos.map((photo, index) => (
          <PhotoCard key={photo.url} photo={photo} index={index} onOpen={open} />
        ))}
      </div>
      <PhotoViewer
        isOpen={isOpen}
        photo={currentPhoto}
        photoCount={photos.length}
        activeIndex={currentIndex}
        onClose={close}
        onNext={goNext}
        onPrev={goPrev}
      />
    </section>
  );
}

export const PhotoGallery = memo(PhotoGalleryComponent);
