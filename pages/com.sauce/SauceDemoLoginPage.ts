import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';
import { env } from '../../config/env';

export class SauceDemoLoginPage extends BasePage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.username = page.getByRole('textbox', { name: 'Username' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async open(baseUrl: string): Promise<void> {
    await this.webutil.openUrl(env.saucedemo.baseUrl);
  }

  async login(username: string, password: string): Promise<void> {
    await this.webutil.inputValue(this.username, username, 'Username');
    await this.webutil.inputValue(this.password, password, 'Password');
    await this.webutil.click(this.loginButton, 'Login');
  }
}
