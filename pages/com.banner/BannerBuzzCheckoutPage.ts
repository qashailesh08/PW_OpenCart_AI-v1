import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export interface BannerBuzzAddress {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
}

export class BannerBuzzCheckoutPage extends BasePage {
  readonly checkoutHeading: Locator;
  readonly email: Locator;
  readonly emailError: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly phone: Locator;
  readonly address: Locator;
  readonly city: Locator;
  readonly state: Locator;
  readonly postcode: Locator;
  readonly country: Locator;
  readonly placeOrder: Locator;
  readonly orderSummary: Locator;
  readonly termsLink: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.checkoutHeading = page.getByRole('heading', { name: 'Checkout As Guest' });
    this.email = page.locator('input[name="email"]');
    this.emailError = page.locator('[class*="error"], [role="alert"]').filter({ hasText: /email/i }).first();
    this.firstName = page.locator('input[name="firstname"]');
    this.lastName = page.locator('input[name="lastname"]');
    this.phone = page.locator('input[name="telephone"]');
    this.address = page.locator('input[name="street"]').first();
    this.city = page.locator('input[name="city"]');
    this.state = page.locator('select[name="state"]');
    this.postcode = page.locator('input[name="postcode"]');
    this.country = page.locator('select[name="country"]');
    this.placeOrder = page.getByRole('button', { name: 'Place Your Order' });
    this.orderSummary = page.getByRole('heading', { name: 'Order Summary' });
    this.termsLink = page.getByRole('link', { name: 'T&C' });
  }

  async submitOrder(): Promise<void> {
    await this.webutil.click(this.placeOrder, 'Place Your Order');
  }

  async fillEmail(email: string): Promise<void> {
    await this.webutil.inputValue(this.email, email, 'Guest email');
  }

  async fillGuestAddress(address: BannerBuzzAddress): Promise<void> {
    await this.webutil.inputValue(this.firstName, address.firstName, 'First name');
    await this.webutil.inputValue(this.lastName, address.lastName, 'Last name');
    await this.webutil.jsFill(this.phone, address.phone, 'Mobile number');
    await this.webutil.inputValue(this.address, address.address, 'Address');
    await this.webutil.inputValue(this.city, address.city, 'City');
    await this.webutil.inputValue(this.postcode, address.postcode, 'ZIP code');
    await this.webutil.selectByValue(this.state, address.state, 'State');
    await this.webutil.selectByValue(this.country, address.country, 'Country');
  }

  async selectShipping(method: string): Promise<void> {
    await this.webutil.check(
      this.page.getByRole('radio', { name: new RegExp(method, 'i') }),
      `${method} shipping`
    );
  }

  async selectPayment(method: string): Promise<void> {
    await this.webutil.jsClick(
      this.page.getByText(method, { exact: true }).first(),
      `${method} payment`
    );
  }
}
