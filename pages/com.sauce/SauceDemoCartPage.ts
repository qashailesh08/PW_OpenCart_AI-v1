import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export class SauceDemoCartPage extends BasePage {
  readonly heading: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page,context: BrowserContext) {
    super(page,context);
    this.heading = page.getByText('Your Cart', { exact: true });
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async removeProduct(name: string): Promise<void> {
    const product = this.cartItems.filter({ hasText: name });
    await this.webutil.click(product.getByRole('button', { name: 'Remove' }), `Remove ${name} from cart`);
  }

  async beginCheckout(): Promise<void> {
    await this.webutil.click(this.checkoutButton, 'Checkout');
  }
}
