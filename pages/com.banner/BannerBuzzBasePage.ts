import type { Locator, Page } from '@playwright/test';
import { BasePage } from '../../pages/com.base/BasePage';

export abstract class BannerBuzzBasePage extends BasePage {
  readonly acceptCookies: Locator;
  readonly continueShopping: Locator;

  protected constructor(page: Page) {
    super(page);
    this.acceptCookies = page.getByText('Accept', { exact: true });
    this.continueShopping = page.getByRole('button', { name: 'Continue Shopping' });
  }

  protected async openBannerBuzz(url: string): Promise<void> {
    await this.webUtil.openUrl(url);
    await this.dismissOverlays();
  }

  protected async dismissOverlays(): Promise<void> {
    if (await this.webUtil.isDisplayed(this.acceptCookies)) {
      await this.webUtil.jsClick(this.acceptCookies, 'Accept cookies');
    }

    if (await this.webUtil.isDisplayed(this.continueShopping)) {
      await this.webUtil.click(this.continueShopping, 'Continue shopping');
    }
  }
}
