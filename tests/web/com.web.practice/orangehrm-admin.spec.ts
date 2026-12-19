import { expect, test } from '@playwright/test';
import { OrangeHRMLoginPage } from '../../../pages/com.web.practice/OrangeHRMLoginPage';

test.describe('OrangeHRM Admin navigation @web', () => {
  test.skip('logs in and opens Admin @web, @e2e', async ({ page,context }) => {
    const loginPage = new OrangeHRMLoginPage(page,context);

    await loginPage.openLoginPage();
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();

    await loginPage.signIn('Admin', 'admin123');
    await expect(page).toHaveURL(/\/dashboard\/index/);
    await expect(loginPage.adminLink).toBeVisible();

    await loginPage.openAdmin();
    await expect(page).toHaveURL(/\/admin\/viewSystemUsers/);
    await expect(loginPage.systemUsersHeading).toBeVisible();
  });
});
