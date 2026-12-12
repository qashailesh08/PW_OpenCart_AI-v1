import { expect, test } from '@playwright/test';
import loginData from '../../../testdata/demowebshop_logindata.json';
import { DemoWebShopLoginPage } from '../../../pages/com.web.practice/DemoWebShopLoginPage';

const appUrl = 'https://demowebshop.tricentis.com/';

test.describe('Demo Web Shop login @web', () => {
  test('logs in with valid credentials @web, @smoke', async ({ page ,context}) => {
    const loginPage = new DemoWebShopLoginPage(page,context);
    await loginPage.openLoginPage(appUrl);
    await loginPage.signIn(loginData.validCredentials.email, loginData.validCredentials.password);
    await expect(loginPage.logoutLink).toBeVisible();
  });

  test('rejects invalid credentials @web, @smoke', async ({ page,context }) => {
    const loginPage = new DemoWebShopLoginPage(page,context);
    await loginPage.openLoginPage(appUrl);
    await loginPage.signIn(
      loginData.invalidCredentials.email,
      loginData.invalidCredentials.password
    );

    await expect(loginPage.loginError).toBeVisible();
    await expect(loginPage.loginError).toContainText('Login was unsuccessful');
  });
});
