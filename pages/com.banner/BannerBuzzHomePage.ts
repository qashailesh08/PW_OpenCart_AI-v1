import type { BrowserContext, Page } from '@playwright/test';
import { BannerBuzzBasePage } from './BannerBuzzBasePage';

export class BannerBuzzHomePage extends BannerBuzzBasePage {
  readonly searchBox;
  readonly searchButton;
  readonly bannersLink;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.bannersLink = page.getByRole('link', { name: 'Banners', exact: true }).first();
  }

  async open(baseUrl: string): Promise<void> {
    await this.openBannerBuzz(baseUrl);
  }

  async search(query: string): Promise<void> {
    await this.webutil.inputValue(this.searchBox, query, 'Search textbox');
    await this.webutil.click(this.searchButton, 'Search');
  }

  async openBanners(): Promise<void> {
    await this.webutil.click(this.bannersLink, 'Banners navigation');
  }
}
