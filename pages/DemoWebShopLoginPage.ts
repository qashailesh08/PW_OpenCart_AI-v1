import type { Locator, Page } from '@playwright/test';
import { WebUtil } from '../utils/webutils';

export class DemoWebShopLoginPage {
  private readonly webUtil: WebUtil;
  readonly loginLink: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly loginError: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.webUtil = new WebUtil(page);
    this.loginLink = page.getByRole('link', { name: 'Log in', exact: true });
    this.emailInput = page.getByLabel('Email:');
    this.passwordInput = page.getByLabel('Password:');
    this.loginButton = page.getByRole('button', { name: 'Log in', exact: true });
    this.loginError = page.locator('.validation-summary-errors');
    this.logoutLink = page.getByRole('link', { name: 'Log out', exact: true });
  }

  async openLoginPage(url: string): Promise<void> {
    await this.webUtil.openUrl(url);
    await this.webUtil.click(this.loginLink, 'Log in link');
    await this.webUtil.waitForVisibility(this.emailInput, 'Login email field');
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.webUtil.inputValue(this.emailInput, email, 'Login email');
    await this.webUtil.inputValue(this.passwordInput, password, 'Login password');
    await this.webUtil.click(this.loginButton, 'Log in button');
  }

  
}
