'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  MdArrowBackIosNew,
  MdArrowForwardIos,
  MdClose,
  MdFullscreen,
  MdFullscreenExit,
} from 'react-icons/md';
import type { MediaItem } from '@/lib/media-types';
import { useSettings } from '../settings/SettingsProvider';

interface PhotoViewerProps {
  isOpen: boolean;
  photo: MediaItem | null;
  photoCount: number;
  activeIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export function PhotoViewer({
  isOpen,
  photo,
  photoCount,
  activeIndex,
  onClose,
  onNext,
  onPrev,
}: PhotoViewerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const viewerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { t } = useSettings();

  const updateFullscreenState = useCallback(() => {
    const fullscreenElement =
      document.fullscreenElement ??
      (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement ??
      (document as unknown as { mozFullScreenElement?: Element }).mozFullScreenElement ??
      (document as unknown as { msFullscreenElement?: Element }).msFullscreenElement ??
      null;
    const current = viewerRef.current;
    setIsFullscreen(fullscreenElement === current);
  }, []);

  const exitFullscreen = useCallback(async () => {
    if (document.exitFullscreen) {
      await document.exitFullscreen();
      return;
    }
    const webkitExitFullscreen = (document as unknown as { webkitExitFullscreen?: () => void }).webkitExitFullscreen;
    if (webkitExitFullscreen) {
      webkitExitFullscreen();
    }
  }, []);

  useEffect(() => {
    updateFullscreenState();
    document.addEventListener('fullscreenchange', updateFullscreenState);
    return () => {
      document.removeEventListener('fullscreenchange', updateFullscreenState);
    };
  }, [updateFullscreenState]);

  const toggleFullscreen = useCallback(async () => {
    const node = viewerRef.current;
    if (!node) {
      return;
    }

    try {
      if (document.fullscreenElement === node) {
        await exitFullscreen();
        return;
      }

      if (document.fullscreenElement && document.fullscreenElement !== node) {
        await exitFullscreen();
      }

      if (node.requestFullscreen) {
        await node.requestFullscreen();
        return;
      }

      const webkitRequestFullscreen = (node as unknown as { webkitRequestFullscreen?: () => void }).webkitRequestFullscreen;
      if (webkitRequestFullscreen) {
        webkitRequestFullscreen();
      }
    } catch (error) {
      console.error('[PhotoViewer] Failed to toggle fullscreen', error);
    }
  }, [exitFullscreen]);

  useEffect(() => {
    if (!isOpen) {
      if (document.fullscreenElement === viewerRef.current) {
        exitFullscreen().catch((error) => {
          console.error('[PhotoViewer] Failed to exit fullscreen on close', error);
        });
      }
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
      if (event.key === 'ArrowRight') {
        onNext();
      }
      if (event.key === 'ArrowLeft') {
        onPrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [exitFullscreen, isOpen, onClose, onNext, onPrev]);

  if (!isOpen || !photo) {
    return null;
  }

  const imageSrc = photo.imageUrl ?? photo.url;
  const titleText = photo.titleKey ? t(photo.titleKey, undefined, photo.title) : photo.title;
  const descriptionText = photo.descriptionKey
    ? t(photo.descriptionKey, undefined, photo.description ?? '')
    : photo.description;
  const photoPositionLabel = t(
    'photoViewer.position',
    { current: activeIndex + 1, total: photoCount },
    `${activeIndex + 1} / ${photoCount}`,
  );
  const dialogLabel = t('photoViewer.dialog', { title: titleText }, `${titleText} viewer`);

  return (
    <div
      className="photo-viewer"
      data-testid="photo-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
    >
      <div
        className="photo-viewer__backdrop"
        aria-hidden="true"
        onClick={onClose}
      />
      <div className="photo-viewer__inner" ref={viewerRef}>
        <button
          type="button"
          className="photo-viewer__fullscreen"
          onClick={toggleFullscreen}
          aria-label={isFullscreen
            ? t('photoViewer.exitFullscreen', undefined, 'Exit fullscreen')
            : t('photoViewer.enterFullscreen', undefined, 'Enter fullscreen')}
          aria-pressed={isFullscreen}
          data-testid="photo-viewer-fullscreen"
        >
          {isFullscreen ? <MdFullscreenExit aria-hidden /> : <MdFullscreen aria-hidden />}
        </button>
        <button
          type="button"
          className="photo-viewer__close"
          onClick={onClose}
          aria-label={t('photoViewer.close')}
          data-testid="photo-viewer-close"
          ref={closeButtonRef}
        >
          <MdClose aria-hidden />
        </button>
        <button
          type="button"
          className="photo-viewer__control photo-viewer__control--prev"
          onClick={onPrev}
          aria-label={t('photoViewer.previous')}
          data-testid="photo-viewer-prev"
        >
          <MdArrowBackIosNew aria-hidden />
        </button>
        <div className="photo-viewer__image-wrapper">
          <Image
            src={imageSrc}
            alt={titleText}
            fill
            sizes="(max-width: 768px) 90vw, 70vw"
            className="photo-viewer__image"
            priority
          />
        </div>
        <button
          type="button"
          className="photo-viewer__control photo-viewer__control--next"
          onClick={onNext}
          aria-label={t('photoViewer.next')}
          data-testid="photo-viewer-next"
        >
          <MdArrowForwardIos aria-hidden />
        </button>
        <div className="photo-viewer__meta">
          <h2 className="h4 mb-2">{titleText}</h2>
          {descriptionText ? (
            <p className="text-secondary mb-2">{descriptionText}</p>
          ) : null}
          <small className="text-secondary">{photoPositionLabel}</small>
        </div>
      </div>
    </div>
  );
}
