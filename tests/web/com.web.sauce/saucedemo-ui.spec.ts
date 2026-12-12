import { env } from '../../../config/env';
import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { SauceDemoCartPage } from '../../../pages/com.sauce/SauceDemoCartPage';
import { SauceDemoCheckoutPage } from '../../../pages/com.sauce/SauceDemoCheckoutPage';
import { SauceDemoInventoryPage } from "../../../pages/com.sauce/SauceDemoInventoryPage";
import { SauceDemoLoginPage } from '../../../pages/com.sauce/SauceDemoLoginPage';
import { expectOrderTotal, expectProductSort } from '../../../utils/ecommerceAssertions';



// function configuredCredentials(): { username: string; password: string } {
//   const { SAUCEDEMO_USERNAME: username, SAUCEDEMO_PASSWORD: password } = process.env;
//   if (!username || !password) {
//     throw new Error('Set SAUCEDEMO_USERNAME and SAUCEDEMO_PASSWORD to run authenticated SauceDemo tests.');
//   }
//   return { username, password };
// }

async function signIn(page: import('@playwright/test').Page): Promise<void> {
  const loginPage = new SauceDemoLoginPage(page);
  // const { username, password } = configuredCredentials();
  await loginPage.open(env.saucedemo.baseUrl);
  await loginPage.login(env.saucedemo.username, env.saucedemo.password);
  await expect(page).toHaveURL(/\/inventory\.html$/);
}

test.describe('SauceDemo authentication @web', () => {
  test('logs in with configured credentials and opens the inventory @web', async ({ page }) => {
    await signIn(page);
    await expect(new SauceDemoInventoryPage(page).heading).toBeVisible();
  });

  test('rejects invalid credentials with the application error @web', async ({ page }) => {
    const loginPage = new SauceDemoLoginPage(page);
    await loginPage.open(env.saucedemo.baseUrl);
    await loginPage.login('invalid-test-user', 'invalid-test-password');

    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Username and password do not match any user in this service'
    );
    await expect(page).toHaveURL(env.saucedemo.baseUrl + '/');
  });

  test('validates a blank username @web', async ({ page }) => {
    const loginPage = new SauceDemoLoginPage(page);
    await loginPage.open(env.saucedemo.baseUrl);
    await loginPage.login('', 'any-password');

    await expect(loginPage.errorMessage).toHaveText('Epic sadface: Username is required');
  });

  test('validates a blank password @web', async ({ page }) => {


    const loginPage = new SauceDemoLoginPage(page);
    await loginPage.open(env.saucedemo.baseUrl);
    await loginPage.login("standard_user", '');

    await expect(loginPage.errorMessage).toHaveText('Epic sadface: Password is required');
  });

  test('logs out and prevents direct access to inventory @web', async ({ page }) => {
    await signIn(page);
    await new SauceDemoInventoryPage(page).logout();

    await expect(page).toHaveURL(env.saucedemo.baseUrl + '/');
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();

    await page.goto(new URL('/inventory.html', env.saucedemo.baseUrl).toString());
    await expect(page).toHaveURL(env.saucedemo.baseUrl + '/');
    await expect(new SauceDemoLoginPage(page).loginButton).toBeVisible();
  });

  test('keeps the authenticated session after refreshing inventory @web', async ({ page }) => {
    await signIn(page);
    await page.reload();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(new SauceDemoInventoryPage(page).heading).toBeVisible();
  });

  test('saves and reuses authenticated Playwright storage state @web', async ({ browser, page }) => {
    await signIn(page);
    const stateDirectory = path.resolve(process.cwd(), 'playwright', '.auth');
    const statePath = path.join(stateDirectory, 'saucedemo.json');
    await mkdir(stateDirectory, { recursive: true });
    await page.context().storageState({ path: statePath });

    const authenticatedContext = await browser.newContext({ storageState: statePath });
    try {
      const authenticatedPage = await authenticatedContext.newPage();
      await authenticatedPage.goto(new URL('/inventory.html', env.saucedemo.baseUrl).toString());
      await expect(authenticatedPage).toHaveURL(/\/inventory\.html$/);
      await expect(new SauceDemoInventoryPage(authenticatedPage).heading).toBeVisible();
    } finally {
      await authenticatedContext.close();
    }
  });
});

test.describe('SauceDemo product listing @web', () => {
  test('displays products with names and prices @web', async ({ page }) => {
    await signIn(page);
    const inventory = new SauceDemoInventoryPage(page);
    const products = await inventory.getProducts();

    expect(products.length, 'At least one product should be displayed').toBeGreaterThan(0);
    for (const product of products) {
      expect(product.name, 'Product name should not be empty').not.toBe('');
      expect(product.price, 'Product price should be displayed').toMatch(/^\$\d+\.\d{2}$/);
    }
  });

  const sortingCases = [
    { option: 'Name (A to Z)', sort: 'name-asc' },
    { option: 'Name (Z to A)', sort: 'name-desc' },
    { option: 'Price (low to high)', sort: 'price-asc' },
    { option: 'Price (high to low)', sort: 'price-desc' },
  ] as const;

  for (const { option, sort } of sortingCases) {
    test(`sorts all displayed products ${option} @web`, async ({ page }) => {
      await signIn(page);
      const inventory = new SauceDemoInventoryPage(page);
      await inventory.sortBy(option);

      expectProductSort(await inventory.getProducts(), sort);
    });
  }
});

test.describe('SauceDemo cart management @web', () => {
  test('adds multiple products, verifies details, and removes an item @web', async ({ page }) => {
    await signIn(page);
    const inventory = new SauceDemoInventoryPage(page);
    await inventory.addProduct('Sauce Labs Backpack');
    await inventory.addProduct('Sauce Labs Bike Light');
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');

    await inventory.openCart();
    const cart = new SauceDemoCartPage(page);
    await expect(cart.cartItems).toHaveCount(2);
    await expect(cart.cartItems.filter({ hasText: 'Sauce Labs Backpack' })).toContainText('$29.99');
    await expect(cart.cartItems.filter({ hasText: 'Sauce Labs Bike Light' })).toContainText('$9.99');

    await cart.removeProduct('Sauce Labs Backpack');
    await expect(cart.cartItems).toHaveCount(1);
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
    await expect(cart.cartItems.first()).toContainText('Sauce Labs Bike Light');
  });

  test('preserves cart items across refresh and navigation @web', async ({ page }) => {
    await signIn(page);
    const inventory = new SauceDemoInventoryPage(page);
    await inventory.addProduct('Sauce Labs Backpack');
    await page.reload();
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

    await new SauceDemoInventoryPage(page).openCart();
    await expect(new SauceDemoCartPage(page).cartItems).toHaveCount(1);
    await page.goBack();

    const returnedInventory = new SauceDemoInventoryPage(page);
    await returnedInventory.addProduct('Sauce Labs Bike Light');
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');
    await returnedInventory.openCart();
    await expect(new SauceDemoCartPage(page).cartItems).toHaveCount(2);
  });

  test('does not add the same product a second time from the inventory @web', async ({ page }) => {
    await signIn(page);
    const inventory = new SauceDemoInventoryPage(page);
    await inventory.addProduct('Sauce Labs Backpack');

    const backpack = inventory.productCards.filter({ hasText: 'Sauce Labs Backpack' });
    await expect(backpack.getByRole('button', { name: 'Remove' })).toBeVisible();
    await expect(backpack.getByRole('button', { name: 'Add to cart' })).toHaveCount(0);
    await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
  });
});

test.describe('SauceDemo checkout @web', () => {
  test('reports required customer information errors @web', async ({ page }) => {
    await signIn(page);
    const inventory = new SauceDemoInventoryPage(page);
    await inventory.addProduct('Sauce Labs Backpack');
    await inventory.openCart();
    await new SauceDemoCartPage(page).beginCheckout();

    const checkout = new SauceDemoCheckoutPage(page);
    await checkout.continueToOverview();
    await expect(checkout.errorMessage).toHaveText('Error: First Name is required');

    await checkout.fillCustomerInformation('Alex', '', '');
    await checkout.continueToOverview();
    await expect(checkout.errorMessage).toHaveText('Error: Last Name is required');

    await checkout.fillCustomerInformation('Alex', 'Tester', '');
    await checkout.continueToOverview();
    await expect(checkout.errorMessage).toHaveText('Error: Postal Code is required');
  });

  test('checks line items and totals, then completes the purchase @web', async ({ page }) => {
    await signIn(page);
    const inventory = new SauceDemoInventoryPage(page);
    await inventory.addProduct('Sauce Labs Backpack');
    await inventory.addProduct('Sauce Labs Bike Light');
    await inventory.openCart();
    await new SauceDemoCartPage(page).beginCheckout();

    const checkout = new SauceDemoCheckoutPage(page);
    await checkout.fillCustomerInformation('Alex', 'Tester', '12345');
    await checkout.continueToOverview();

    await expect(checkout.overviewItems).toHaveCount(2);
    await expect(checkout.overviewItems.filter({ hasText: 'Sauce Labs Backpack' })).toContainText('$29.99');
    await expect(checkout.overviewItems.filter({ hasText: 'Sauce Labs Bike Light' })).toContainText('$9.99');

    const subtotal = await checkout.subtotal.innerText();
    const tax = await checkout.tax.innerText();
    const total = await checkout.total.innerText();
    expectOrderTotal(subtotal, tax, total);

    await checkout.finishOrder();
    await expect(checkout.confirmation).toBeVisible();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
  });
});
