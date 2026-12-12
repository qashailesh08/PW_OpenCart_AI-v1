import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from '../com.base/BasePage';
import { BannerBuzzProductPage } from './BannerBuzzProductPage';

export class BannerBuzzSearchPage extends BasePage {
  readonly heading: Locator;
  readonly productLinks: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.heading = page.getByRole('heading', { name: /Search Result for 'Custom Vinyl Banners'/ });
    this.productLinks = page.getByRole('link', { name: 'Custom Vinyl Banners', exact: true });
  }

  async openFirstProduct(): Promise<BannerBuzzProductPage> {
    const href = await this.webutil.getAttribute(
      this.productLinks.first(),
      'href',
      'Custom Vinyl Banners result'
    );

    if (!href) {
      throw new Error('Custom Vinyl Banners result did not expose a product URL');
    }

    await this.webutil.openUrl(new URL(href, this.page.url()).href);
    return new BannerBuzzProductPage(this.page,this.context);
  }
}
