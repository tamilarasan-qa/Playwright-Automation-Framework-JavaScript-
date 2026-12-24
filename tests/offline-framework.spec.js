const { test, expect } = require('@playwright/test');

test('offline framework smoke', async ({ page }) => {
    await page.setContent('<main><h1>Offline framework check</h1></main>');
    await expect(page.getByRole('heading', {
        name: 'Offline framework check',
        exact: true
    })).toBeVisible();
});
