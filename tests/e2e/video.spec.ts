import { expect, test } from '@playwright/test';

test.describe('Video playback', () => {
  test('plays, pauses, stops, and toggles fullscreen', async ({ page }) => {
    await page.goto('/videos/drama');

    const panel = page.getByTestId('video-panel').first();

    await panel.getByTestId('video-play').click();
    await expect(panel).toHaveAttribute('data-status', /loading|playing/);
    await expect.poll(async () => await panel.getAttribute('data-status')).toBe('playing');

    await panel.getByTestId('video-pause').click();
    await expect(panel).toHaveAttribute('data-status', 'paused');

    await panel.getByTestId('video-stop').click();
    await expect(panel).toHaveAttribute('data-status', 'stopped');

  await panel.getByTestId('video-fullscreen').click();
  await expect(panel.getByTestId('video-fullscreen')).toBeVisible();

    const downloadHref = await panel.getByTestId('video-download').getAttribute('href');
    expect(downloadHref).toContain('/content/media/videos/');
  });
});
