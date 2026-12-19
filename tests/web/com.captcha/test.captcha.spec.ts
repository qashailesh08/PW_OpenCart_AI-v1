import { test, expect } from "@playwright/test";

test('captcha fail ho toh account create nahi hona chahiye', async ({ page }) => {
    await page.goto('https://www.maliye.in/register');

    await page.getByRole('textbox', { name: 'Your name' }).fill('Captcha Test');
    await page.getByRole('textbox', { name: 'Mobile number' }).fill('9999999999');
    await page.getByRole('textbox', { name: 'Email' }).fill(`captcha-${Date.now()}@example.com`);

    const pinDigits = page.getByRole('textbox', { name: 'PIN digit 1' });
    await pinDigits.nth(0).fill('1');
    await pinDigits.nth(1).fill('1');
    for (let i = 2; i <= 6; i++) {
        await page.getByRole('textbox', { name: `PIN digit ${i}` }).nth(0).fill(String(i));
        await page.getByRole('textbox', { name: `PIN digit ${i}` }).nth(1).fill(String(i));
    }

    await page.getByRole('checkbox').check();

    const turnstileResponse = page.locator('input[name="cf-turnstile-response"]');
    await expect(turnstileResponse).toHaveCount(1);
    await expect(turnstileResponse).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Create account' })).toBeDisabled();
    await expect(page).toHaveURL(/register/);
});