import type { Locator, Page } from '@playwright/test';
import { WebUtil } from '../utils/webutils';

export class SauceDemoLoginPage {
  private readonly webUtil: WebUtil;
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.webUtil = new WebUtil(page);
    this.username = page.getByRole('textbox', { name: 'Username' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async open(baseUrl: string): Promise<void> {
    await this.webUtil.openUrl(baseUrl);
  }

  async login(username: string, password: string): Promise<void> {
    await this.webUtil.inputValue(this.username, username, 'Username');
    await this.webUtil.inputValue(this.password, password, 'Password');
    await this.webUtil.click(this.loginButton, 'Login');
  }
}
