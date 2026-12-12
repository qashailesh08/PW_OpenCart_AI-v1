import 'dotenv/config';
import { expect, test } from '@playwright/test';
import{LoginPage} from "../../../pages/com.web.practice/LoginPage";

const appUrl = process.env.WEB_APP_URL ?? 'http://localhost/opencartsite/';

test.describe('Customer sign in @web', () => {
  test('signs in with configured customer credentials @web,@e2e', async ({ page ,context}) => {
    const email = process.env.OPENCART_EMAIL ?? process.env.APP_EMAIL;
    const password = process.env.OPENCART_PASSWORD ?? process.env.APP_PASSWORD;

    if (!email || !password) {
      throw new Error(
        'Set OPENCART_EMAIL and OPENCART_PASSWORD, or APP_EMAIL and APP_PASSWORD, to run this test.'
      );
    }

    const loginPage = new LoginPage(page,context);
    await loginPage.openLoginPage(appUrl);
    await expect(loginPage.wishListLink).toBeVisible();
    await expect(loginPage.cartSummaryButton).toBeVisible();
    await expect(page).toHaveTitle('Account Login');
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.forgottenPasswordLink).toBeVisible();
    await expect(loginPage.continueLink).toBeVisible();

    await loginPage.signIn(email, password);

    await expect(page).toHaveURL(/route=account\/account/);
    await expect(loginPage.accountHeading).toBeVisible();
    await expect(loginPage.accountEditLink).toBeVisible();
    await expect(loginPage.addressBookLink).toBeVisible();
    await expect(loginPage.accountWishListLink).toBeVisible();
    await expect(loginPage.orderHistoryLink).toBeVisible();
    await expect(loginPage.logoutLink).toBeVisible();
  });
});
