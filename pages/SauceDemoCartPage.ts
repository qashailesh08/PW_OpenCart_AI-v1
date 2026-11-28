import type { Locator, Page } from '@playwright/test';
import { WebUtil } from '../utils/webutils';

export class SauceDemoCartPage {
  private readonly webUtil: WebUtil;
  readonly heading: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.webUtil = new WebUtil(page);
    this.heading = page.getByText('Your Cart', { exact: true });
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async removeProduct(name: string): Promise<void> {
    const product = this.cartItems.filter({ hasText: name });
    await this.webUtil.click(product.getByRole('button', { name: 'Remove' }), `Remove ${name} from cart`);
  }

  async beginCheckout(): Promise<void> {
    await this.webUtil.click(this.checkoutButton, 'Checkout');
  }
}
