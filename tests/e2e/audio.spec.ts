import { expect, test } from '@playwright/test';

test.describe('Audio playback', () => {
  test('plays, pauses, and stops a track', async ({ page }) => {
    await page.goto('/audios/eels/beautiful-freak');

    const panel = page.getByTestId('audio-panel').first();

  await panel.getByTestId('audio-play').click();
  await expect(panel).toHaveAttribute('data-status', /loading|playing/);
  await expect.poll(async () => await panel.getAttribute('data-status')).toBe('playing');

    await panel.getByTestId('audio-pause').click();
    await expect(panel).toHaveAttribute('data-status', 'paused');

    await panel.getByTestId('audio-stop').click();
    await expect(panel).toHaveAttribute('data-status', 'stopped');

    const downloadHref = await panel.getByTestId('audio-download').getAttribute('href');
    expect(downloadHref).toContain('/content/media/audios/');
  });
});
