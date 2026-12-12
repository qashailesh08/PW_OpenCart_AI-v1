import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export class SauceDemoCheckoutPage extends BasePage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;
  readonly overviewItems: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;
  readonly confirmation: Locator;

  constructor(page: Page,context :BrowserContext) {
    super(page,context);
    this.firstName = page.locator('[data-test="firstName"]');
    this.lastName = page.locator('[data-test="lastName"]');
    this.postalCode = page.locator('[data-test="postalCode"]');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.errorMessage = page.locator('[data-test="error"]');
    this.overviewItems = page.locator('[data-test="inventory-item"]');
    this.subtotal = page.locator('[data-test="subtotal-label"]');
    this.tax = page.locator('[data-test="tax-label"]');
    this.total = page.locator('[data-test="total-label"]');
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.confirmation = page.getByText('Thank you for your order!', { exact: true });
  }

  async fillCustomerInformation(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.webutil.inputValue(this.firstName, firstName, 'First name');
    await this.webutil.inputValue(this.lastName, lastName, 'Last name');
    await this.webutil.inputValue(this.postalCode, postalCode, 'Postal code');
  }

  async continueToOverview(): Promise<void> {
    await this.webutil.click(this.continueButton, 'Continue checkout');
  }

  async finishOrder(): Promise<void> {
    await this.webutil.click(this.finishButton, 'Finish order');
  }
}
