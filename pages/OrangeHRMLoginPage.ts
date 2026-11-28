import type { Locator, Page } from '@playwright/test';
import { WebUtil } from '../utils/webutils';

export class OrangeHRMLoginPage {
  private readonly webUtil: WebUtil;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly adminLink: Locator;
  readonly systemUsersHeading: Locator;

  constructor(page: Page) {
    this.webUtil = new WebUtil(page);
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.adminLink = page.getByRole('link', { name: 'Admin', exact: true });
    this.systemUsersHeading = page.getByRole('heading', { name: 'System Users' });
  }

  async openLoginPage(): Promise<void> {
    await this.webUtil.openUrl(
      'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login'
    );
    await this.webUtil.waitForVisibility(this.usernameInput, 'Username field');
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.webUtil.inputValue(this.usernameInput, username, 'Username');
    await this.webUtil.inputValue(this.passwordInput, password, 'Password');
    await this.webUtil.click(this.loginButton, 'Login button');
    await this.webUtil.waitForVisibility(this.adminLink, 'Admin navigation link');
  }

  async openAdmin(): Promise<void> {
    await this.webUtil.click(this.adminLink, 'Admin navigation link');
    await this.webUtil.waitForVisibility(this.systemUsersHeading, 'System Users heading');
  }
}
