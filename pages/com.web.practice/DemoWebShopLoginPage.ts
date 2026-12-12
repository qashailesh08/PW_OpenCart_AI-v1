import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export class DemoWebShopLoginPage extends BasePage {
  readonly loginLink: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly loginError: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.loginLink = page.getByRole('link', { name: 'Log in', exact: true });
    this.emailInput = page.getByLabel('Email:');
    this.passwordInput = page.getByLabel('Password:');
    this.loginButton = page.getByRole('button', { name: 'Log in', exact: true });
    this.loginError = page.locator('.validation-summary-errors');
    this.logoutLink = page.getByRole('link', { name: 'Log out', exact: true });
  }

  async openLoginPage(url: string): Promise<void> {
    await this.webutil.openUrl(url);
    await this.webutil.click(this.loginLink, 'Log in link');
    await this.webutil.waitForVisibility(this.emailInput, 'Login email field');
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.webutil.inputValue(this.emailInput, email, 'Login email');
    await this.webutil.inputValue(this.passwordInput, password, 'Login password');
    await this.webutil.click(this.loginButton, 'Log in button');
  }

  
}
