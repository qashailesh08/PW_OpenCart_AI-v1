import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export class LoginPage extends BasePage {
  readonly accountMenu: Locator;
  readonly loginMenuItem: Locator;
  readonly wishListLink: Locator;
  readonly cartSummaryButton: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly forgottenPasswordLink: Locator;
  readonly continueLink: Locator;
  readonly accountHeading: Locator;
  readonly accountEditLink: Locator;
  readonly addressBookLink: Locator;
  readonly accountWishListLink: Locator;
  readonly orderHistoryLink: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.accountMenu = page.locator('a.dropdown-toggle[title="My Account"]');
    this.loginMenuItem = page.getByRole('link', { name: 'Login', exact: true });
    this.wishListLink = page.getByRole('link', { name: 'Wish List (0)' });
    this.cartSummaryButton = page.getByRole('button', { name: /0 item\(s\) - \$0\.00/ });
    this.emailInput = page.locator('#input-email');
    this.passwordInput = page.locator('#input-password');
    this.loginButton = page.locator('input[type="submit"]');
    this.forgottenPasswordLink = page
      .locator('#content')
      .getByRole('link', { name: 'Forgotten Password' });
    this.continueLink = page.locator('#content').getByRole('link', { name: 'Continue' });
    this.accountHeading = page.locator('#content').getByRole('heading', { name: 'My Account' });
    this.accountEditLink = page
      .locator('#content')
      .getByRole('link', { name: 'Edit your account information' });
    this.addressBookLink = page
      .locator('#content')
      .getByRole('link', { name: 'Modify your address book entries' });
    this.accountWishListLink = page
      .locator('#content')
      .getByRole('link', { name: 'Modify your wish list' });
    this.orderHistoryLink = page
      .locator('#content')
      .getByRole('link', { name: 'View your order history' });
    this.logoutLink = page.locator('#column-right').getByRole('link', { name: 'Logout' });
  }

  async openLoginPage(url: string): Promise<void> {
    await this.webutil.openUrl(url);
    await this.webutil.click(this.accountMenu, 'My Account menu');
    await this.webutil.click(this.loginMenuItem, 'Login menu item');
    await this.webutil.waitForVisibility(this.emailInput, 'Login email field');
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.webutil.inputValue(this.emailInput, email, 'Login email');
    await this.webutil.inputValue(this.passwordInput, password, 'Login password');
    await this.webutil.click(this.loginButton, 'Login button');
  }
}
