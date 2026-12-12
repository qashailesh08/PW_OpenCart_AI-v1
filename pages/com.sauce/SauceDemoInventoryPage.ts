import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export interface InventoryProduct {
  name: string;
  price: string;
  priceCents: number;
}

export type InventorySort =
  | 'Name (A to Z)'
  | 'Name (Z to A)'
  | 'Price (low to high)'
  | 'Price (high to low)';

export class SauceDemoInventoryPage extends BasePage {
  readonly heading: Locator;
  readonly productCards: Locator;
  readonly sortSelect: Locator;
  readonly cartButton: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.heading = page.getByText('Products', { exact: true });
    this.productCards = page.locator('[data-test="inventory-item"]');
    this.sortSelect = page.getByRole('combobox', { name: 'Sort products' });
    this.cartButton = page.locator('[data-test="shopping-cart-link"]');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByRole('button', { name: 'Logout' });
  }

  async sortBy(option: InventorySort): Promise<void> {
    await this.webutil.selectByVisibleText(this.sortSelect, option, 'Product sort');
  }

  async getProducts(): Promise<InventoryProduct[]> {
    return this.productCards.evaluateAll((cards) =>
      cards.map((card) => {
        const name = card.querySelector('[data-test="inventory-item-name"]')?.textContent?.trim() ?? '';
        const price = card.querySelector('[data-test="inventory-item-price"]')?.textContent?.trim() ?? '';
        const amount = Number(price.replace(/[^\d.]/g, ''));

        return { name, price, priceCents: Math.round(amount * 100) };
      })
    );
  }

  async addProduct(name: string): Promise<void> {
    const productCard = this.productCards.filter({ hasText: name });
    await this.webutil.click(productCard.getByRole('button', { name: 'Add to cart' }), `Add ${name}`);
  }

  async removeProduct(name: string): Promise<void> {
    const productCard = this.productCards.filter({ hasText: name });
    await this.webutil.click(productCard.getByRole('button', { name: 'Remove' }), `Remove ${name}`);
  }

  async openCart(): Promise<void> {
    await this.webutil.click(this.cartButton, 'Shopping cart');
  }

  async logout(): Promise<void> {
    await this.webutil.click(this.menuButton, 'Open menu');
    await this.webutil.click(this.logoutLink, 'Logout');
  }
}
