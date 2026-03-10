import { test, expect } from '@playwright/test';

test.describe('Photo gallery', () => {
  test('opens viewer and navigates between photos', async ({ page }) => {
    await page.goto('/photos/landscapes');

    const photoCards = page.getByTestId('photo-card');
    await expect(photoCards).toHaveCount(2);

    await page.getByTestId('photo-card-open').first().click();

    const viewer = page.getByTestId('photo-viewer');
    await expect(viewer).toBeVisible();
    await expect(viewer.getByRole('img', { name: 'Mountain Sunrise' })).toBeVisible();

    await page.getByTestId('photo-viewer-next').click();
    await expect(viewer.getByRole('img', { name: 'Forest Trail' })).toBeVisible();

    await page.keyboard.press('ArrowLeft');
    await expect(viewer.getByRole('img', { name: 'Mountain Sunrise' })).toBeVisible();

    await page.getByTestId('photo-viewer-close').click();
    await expect(page.getByTestId('photo-viewer')).toHaveCount(0);
  });
});
