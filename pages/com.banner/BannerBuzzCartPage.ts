import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export class BannerBuzzCartPage extends BasePage {
  readonly cartHeading: Locator;
  readonly itemName: Locator;
  readonly quantity: Locator;
  readonly increaseQuantityButton: Locator;
  readonly coupon: Locator;
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly couponError: Locator;
  readonly removeButton: Locator;
  readonly emptyCart: Locator;
  readonly proceedToCheckoutButton: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.cartHeading = page.getByText('Shopping Cart', { exact: false }).first();
    this.itemName = page.getByText('Custom Vinyl Banners', { exact: true }).first();
    this.quantity = page.locator('input[name="quantity"]');
    this.increaseQuantityButton = page.locator('input[name="quantity"]').locator('xpath=following-sibling::button[1]');
    this.coupon = page.getByText('Coupon', { exact: true });
    this.couponInput = page.locator('input[placeholder*="coupon" i], input[name*="coupon" i]').first();
    this.applyCouponButton = page.getByRole('button', { name: /apply/i }).first();
    this.couponError = page.getByText(/invalid|not valid|does not exist/i).first();
    this.removeButton = page.getByRole('button', { name: 'Remove', exact: true }).first();
    this.emptyCart = page.getByText(/empty/i).first();
    this.proceedToCheckoutButton = page.getByRole('button', { name: 'Proceed to Checkout' });
  }

  async increaseQuantity(): Promise<void> {
    await this.webutil.jsClick(this.increaseQuantityButton, 'Increase cart quantity');
  }

  async applyCoupon(code: string): Promise<void> {
    await this.webutil.click(this.coupon, 'Coupon');
    await this.webutil.inputValue(this.couponInput, code, 'Coupon code');
    await this.webutil.click(this.applyCouponButton, 'Apply coupon');
  }

  async removeItem(): Promise<void> {
    await this.webutil.jsClick(this.removeButton, 'Remove cart item');
    await this.webutil.waitForVisibility(this.emptyCart, 'Empty cart');
  }

  async proceedToCheckout(): Promise<void> {
    await this.webutil.click(this.proceedToCheckoutButton, 'Proceed to Checkout');
    await this.webutil.waitForVisibility(
      this.page.getByRole('heading', { name: 'Checkout As Guest' }),
      'Checkout As Guest heading'
    );
  }
}
