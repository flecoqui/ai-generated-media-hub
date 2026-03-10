'use client';

export async function enterFullscreen(element: HTMLVideoElement | HTMLDivElement) {
  if (!element.requestFullscreen) {
    return;
  }
  try {
    await element.requestFullscreen();
  } catch (error) {
    console.error('[fullscreen] Failed to enter fullscreen', error);
  }
}

export async function exitFullscreen() {
  if (!document.fullscreenElement) {
    return;
  }
  try {
    await document.exitFullscreen();
  } catch (error) {
    console.error('[fullscreen] Failed to exit fullscreen', error);
  }
}

export function isFullscreenActive(target?: Element | null): boolean {
  if (!document.fullscreenElement) {
    return false;
  }
  if (!target) {
    return true;
  }
  return document.fullscreenElement === target;
}
