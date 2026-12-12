import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export abstract class BannerBuzzBasePage extends BasePage {
  readonly acceptCookies: Locator;
  readonly continueShopping: Locator;

  protected constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.acceptCookies = page.getByText('Accept', { exact: true });
    this.continueShopping = page.getByRole('button', { name: 'Continue Shopping' });
  }

  protected async openBannerBuzz(url: string): Promise<void> {
    await this.webutil.openUrl(url);
    await this.dismissOverlays();
  }

  protected async dismissOverlays(): Promise<void> {
    if (await this.webutil.isDisplayed(this.acceptCookies)) {
      await this.webutil.jsClick(this.acceptCookies, 'Accept cookies');
    }

    if (await this.webutil.isDisplayed(this.continueShopping)) {
      await this.webutil.click(this.continueShopping, 'Continue shopping');
    }
  }
}
