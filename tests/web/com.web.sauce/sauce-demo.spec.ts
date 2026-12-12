import { test, BrowserContext } from '@playwright/test';
import { SouceDemo } from '../../../pages/com.sauce/souce-demo-page';

test('TC01 Valid Login @web, @sanity', async ({ page, context }) => {
  const sauce = new SouceDemo(page, context);
  await sauce.openHomePage();
  await sauce.loginWithEnvUser();
});

test('TC02 Verify successful login and navigation to products page @web, @sanity', async ({ page, context }) => {
  const sauce = new SouceDemo(page, context);
  await sauce.openHomePage();
  await sauce.productNavigate();
});