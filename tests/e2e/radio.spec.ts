import { expect, test } from '@playwright/test';

test.describe('Radio streaming', () => {
  test('plays, pauses, and stops a station', async ({ page }) => {
    await page.goto('/radios');

    const panel = page.getByTestId('radio-panel').first();

    await panel.getByTestId('radio-play').click();
    await expect(panel).toHaveAttribute('data-status', /loading|playing/);

    await panel.getByTestId('radio-pause').click();
    await expect(panel).toHaveAttribute('data-status', /paused|stopped/);

    await panel.getByTestId('radio-stop').click();
    await expect(panel).toHaveAttribute('data-status', /stopped|idle/);

    await expect(panel.getByTestId('radio-badge')).toContainText('Live');
  });
});
