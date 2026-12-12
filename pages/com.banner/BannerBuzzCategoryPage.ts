import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BasePage } from './../../pages/com.base/BasePage';
import { BannerBuzzProductPage } from './BannerBuzzProductPage';

export class BannerBuzzCategoryPage extends BasePage {
  readonly bannersBreadcrumb: Locator;
  readonly vinylBannersBreadcrumb: Locator;
  readonly vinylBannersLink: Locator;
  readonly customVinylBannersLink: Locator;
  readonly homeLink: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.bannersBreadcrumb = page.getByRole('link', { name: 'Banners', exact: true }).last();
    this.vinylBannersBreadcrumb = page.getByRole('link', { name: 'Vinyl Banners', exact: true }).last();
    this.vinylBannersLink = page.getByRole('link', { name: 'Vinyl Banners', exact: true }).first();
    this.customVinylBannersLink = page.getByRole('link', { name: 'Custom Vinyl Banners', exact: true }).first();
    this.homeLink = page.getByRole('link', { name: 'BannerBuzz', exact: true }).first();
  }

  async openVinylBanners(): Promise<void> {
    await this.webutil.click(this.vinylBannersLink, 'Vinyl Banners category');
    await this.webutil.waitForVisibility(this.vinylBannersBreadcrumb, 'Vinyl Banners breadcrumb');
  }

  async openCustomVinylBanners(): Promise<BannerBuzzProductPage> {
    await this.webutil.click(this.customVinylBannersLink, 'Custom Vinyl Banners product');
    await this.page.waitForURL(/\/custom-vinyl-banners\/p/);
    const productPage = new BannerBuzzProductPage(this.page,this.context);
    await this.webutil.waitForVisibility(productPage.title, 'Custom Vinyl Banners title');
    return productPage;
  }

  async openInvalidCategory(baseUrl: string): Promise<void> {
    await this.webutil.openUrl(`${baseUrl}/not-a-real-bannerbuzz-category`);
  }
}
