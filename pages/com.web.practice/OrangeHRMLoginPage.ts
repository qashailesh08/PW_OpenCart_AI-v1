import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export class OrangeHRMLoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly adminLink: Locator;
  readonly systemUsersHeading: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.adminLink = page.getByRole('link', { name: 'Admin', exact: true });
    this.systemUsersHeading = page.getByRole('heading', { name: 'System Users' });
  }

  async openLoginPage(): Promise<void> {
    await this.webutil.openUrl(
      'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login'
    );
    await this.webutil.waitForVisibility(this.usernameInput, 'Username field');
  }

  async signIn(username: string, password: string): Promise<void> {
    await this.webutil.inputValue(this.usernameInput, username, 'Username');
    await this.webutil.inputValue(this.passwordInput, password, 'Password');
    await this.webutil.click(this.loginButton, 'Login button');
    await this.webutil.waitForVisibility(this.adminLink, 'Admin navigation link');
  }

  async openAdmin(): Promise<void> {
    await this.webutil.click(this.adminLink, 'Admin navigation link');
    await this.webutil.waitForVisibility(this.systemUsersHeading, 'System Users heading');
  }
}
