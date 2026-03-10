'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { MediaItem } from '@/lib/media-types';

export interface PhotoCarouselController {
  isOpen: boolean;
  currentIndex: number;
  currentPhoto: MediaItem | null;
  open: (index: number) => void;
  close: () => void;
  goNext: () => void;
  goPrev: () => void;
}

export function usePhotoCarousel(photos: MediaItem[]): PhotoCarouselController {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const photoCount = photos.length;

  const open = useCallback(
    (index: number) => {
      if (photoCount === 0) {
        return;
      }
      const safeIndex = ((index % photoCount) + photoCount) % photoCount;
      setCurrentIndex(safeIndex);
      setIsOpen(true);
    },
    [photoCount],
  );

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const goNext = useCallback(() => {
    if (photoCount <= 1) {
      return;
    }
    setCurrentIndex((previous) => (previous + 1) % photoCount);
  }, [photoCount]);

  const goPrev = useCallback(() => {
    if (photoCount <= 1) {
      return;
    }
    setCurrentIndex((previous) => (previous - 1 + photoCount) % photoCount);
  }, [photoCount]);

  useEffect(() => {
    if (photoCount === 0 && isOpen) {
      setIsOpen(false);
    }
  }, [photoCount, isOpen]);

  useEffect(() => {
    if (photoCount > 0 && currentIndex >= photoCount) {
      setCurrentIndex(0);
    }
  }, [photoCount, currentIndex]);

  const currentPhoto = useMemo(() => {
    if (photoCount === 0) {
      return null;
    }
    return photos[currentIndex] ?? null;
  }, [currentIndex, photoCount, photos]);

  return {
    isOpen,
    currentIndex,
    currentPhoto,
    open,
    close,
    goNext,
    goPrev,
  };
}
