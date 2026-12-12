import { test, expect, type Page } from '@playwright/test';
import { env } from '../../../config/env';
import { BannerBuzzBasePage } from '../../../pages/com.banner/BannerBuzzBasePage';
import { BannerBuzzHomePage } from '../../../pages/com.banner/BannerBuzzHomePage';
import { BannerBuzzSearchPage } from '../../../pages/com.banner/BannerBuzzSearchPage';
import { BannerBuzzCategoryPage } from '../../../pages/com.banner/BannerBuzzCategoryPage';
import { BannerBuzzProductPage } from '../../../pages/com.banner/BannerBuzzProductPage';
import { BannerBuzzCartPage } from '../../../pages/com.banner/BannerBuzzCartPage';
import { BannerBuzzCheckoutPage } from '../../../pages/com.banner/BannerBuzzCheckoutPage';




async function configureBannerAndOpenCart(page: Page): Promise<BannerBuzzCartPage> {
  const productPage = new BannerBuzzProductPage(page);
  await productPage.open(env.banner.bnurl);
  await productPage.selectStandardSize('3x2');
  await productPage.selectSingleSided();
  await productPage.selectHangingOption('banner_metal_grommets');
  await productPage.setQuantity(2);
  await productPage.skipDesignAndAddToCart();
  return new BannerBuzzCartPage(page);
}

test.describe('BannerBuzz Core User Operations @web', () => {
  test('Search for a product and open a matching result @web', async ({ page }) => {
    const homePage = new BannerBuzzHomePage(page);
    await homePage.open(env.banner.bnurl);
    await homePage.search('Custom Vinyl Banners');

    const searchPage = new BannerBuzzSearchPage(page);
    await expect(searchPage.heading).toBeVisible();

    const productPage = await searchPage.openFirstProduct();
    await expect(productPage.title).toBeVisible();

    await productPage.goBack();
    await expect(searchPage.heading).toBeVisible();
  });

  test('Browse categories and reach a product through navigation @web', async ({ page }) => {
    const homePage = new BannerBuzzHomePage(page);
    await homePage.open(env.banner.bnurl);
    await homePage.openBanners();

    const categoryPage = new BannerBuzzCategoryPage(page);
    await expect(categoryPage.bannersBreadcrumb).toBeVisible();
    await categoryPage.openVinylBanners();
    await expect(categoryPage.vinylBannersBreadcrumb).toBeVisible();

    const productPage = await categoryPage.openCustomVinylBanners();
    await expect(productPage.title).toBeVisible();

    await categoryPage.openInvalidCategory(env.banner.bnurl);
    await expect(categoryPage.homeLink).toBeVisible();
  });

  test('Configure a custom vinyl banner and add it to the cart @web', async ({ page }) => {
    const productPage = new BannerBuzzProductPage(page);
    await productPage.open(env.banner.bnurl);
    await productPage.selectCustomSize('3', '2');
    await productPage.selectSingleSided();
    await productPage.selectHangingOption('banner_metal_grommets');
    await productPage.setQuantity(2);
    await productPage.skipDesignAndAddToCart();

    const cartPage = new BannerBuzzCartPage(page);
    await expect(cartPage.itemName).toBeVisible();
    await expect(cartPage.quantity).toHaveValue('2');
  });

  test.fail('Review and manage the shopping cart @web', async ({ page }) => {
    const cartPage = await configureBannerAndOpenCart(page);
    await expect(cartPage.itemName).toBeVisible();

    await cartPage.increaseQuantity();
    await expect(cartPage.quantity).toHaveValue('3');

    await cartPage.applyCoupon('INVALID-BANNERBUZZ-COUPON');
    await expect(cartPage.couponError).toBeVisible();

    await cartPage.removeItem();
    await expect(cartPage.emptyCart).toBeVisible();

    const restoredCartPage = await configureBannerAndOpenCart(page);
    await restoredCartPage.proceedToCheckout();
    await expect(new BannerBuzzCheckoutPage(page).checkoutHeading).toBeVisible();
  });

  test('Validate guest checkout without placing a real order @web', async ({ page }) => {
    const cartPage = await configureBannerAndOpenCart(page);
    await cartPage.proceedToCheckout();

    const checkoutPage = new BannerBuzzCheckoutPage(page);
    await expect(checkoutPage.checkoutHeading).toBeVisible();

    await checkoutPage.submitOrder();
    await expect(checkoutPage.emailError).toBeVisible();

    await checkoutPage.fillEmail('not-an-email');
    await checkoutPage.submitOrder();
    await expect(checkoutPage.emailError).toBeVisible();

    await checkoutPage.fillEmail(env.banner.bnemail);
    await checkoutPage.fillGuestAddress({
      firstName: env.banner.bnfirstname,
      lastName: env.banner.bnlastname,
      phone: env.banner.bnphone,
      address: env.banner.bnaddress,
      city: env.banner.bncity,
      state: env.banner.bnstate,
      postcode: env.banner.bnpcode,
      country: env.banner.bncountry,
    });
    await checkoutPage.selectShipping('Super Saver');
    await checkoutPage.selectPayment('Paypal');

    await expect(checkoutPage.orderSummary).toBeVisible();
    await expect(checkoutPage.termsLink).toBeVisible();
    await expect(checkoutPage.placeOrder).toBeVisible();
  });
});
