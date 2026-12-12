import type { BrowserContext, Locator, Page } from '@playwright/test';
import { BannerBuzzBasePage } from './BannerBuzzBasePage';
import { WebUtil } from '../../utils/webutils';



export class BannerBuzzProductPage extends BannerBuzzBasePage {
  readonly page: Page;
  readonly webutil: WebUtil;
  readonly title: Locator;
  readonly standardSize: Locator;
  readonly customSizeButton: Locator;
  readonly width: Locator;
  readonly height: Locator;
  readonly singleSided: Locator;
  readonly hangingOption: Locator;
  readonly quantity: Locator;
  readonly plusButton: Locator;
  readonly selectDesignMethod: Locator;
  readonly skipDesign: Locator;
  readonly goToCart: Locator;

  constructor(page: Page,context:BrowserContext) {
    super(page,context);
    this.page = page;
    this.webutil = new WebUtil(page);
    this.title = page.getByRole('heading', {
      name: 'Custom Vinyl Banners',
      exact: true,
      level: 1,
    });
    this.standardSize = page.locator('input[name="size"][value="3x2"]');
    this.customSizeButton = page.getByRole('button', { name: 'Custom Size' });
    this.width = page.getByRole('textbox', { name: 'W' });
    this.height = page.getByRole('textbox', { name: 'H', exact: true });
    this.singleSided = page.locator('input[name="two_sided"][value="no_two_side"]');
    this.hangingOption = page.locator('input[name="finish_options"][value="banner_metal_grommets"]');
    this.quantity = page.locator('input[name="qty"]');
    this.plusButton = page.getByRole('button', { name: 'plusbtn' });
    this.selectDesignMethod = page.getByRole('button', { name: 'Select Design Method' });
    this.skipDesign = page.getByText('Skip for now, I’ll do this later', { exact: true });
    this.goToCart = page.getByRole('button', { name: 'Go to Cart' });
  }

  async open(baseUrl: string): Promise<void> {
    await this.openBannerBuzz(`${baseUrl}/custom-vinyl-banners/p`);
    await this.webutil.waitForVisibility(this.title, 'Custom Vinyl Banners title');
  }

  async selectStandardSize(value = '3x2'): Promise<void> {
    await this.webutil.check(
      this.page.locator(`input[name="size"][value="${value}"]`),
      `${value} size`
    );
  }

  async selectCustomSize(width: string, height: string): Promise<void> {
    await this.webutil.click(this.customSizeButton, 'Custom Size');
    await this.webutil.inputValue(this.width, width, 'Custom width');
    await this.webutil.inputValue(this.height, height, 'Custom height');
  }

  async selectSingleSided(): Promise<void> {
    await this.webutil.check(this.singleSided, 'Single Sided');
  }

  async selectHangingOption(value: string): Promise<void> {
    await this.webutil.check(
      this.page.locator(`input[name="finish_options"][value="${value}"]`),
      `${value} hanging option`
    );
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.webutil.inputValue(this.quantity, String(quantity), 'Product quantity');
  }

  async skipDesignAndAddToCart(): Promise<void> {
    await this.webutil.click(this.selectDesignMethod, 'Select Design Method');
    await this.webutil.waitForVisibility(this.skipDesign, 'Skip design option');
    await this.webutil.click(this.skipDesign, 'Skip design');
    await this.webutil.waitForVisibility(this.goToCart, 'Go to Cart confirmation');
    await this.webutil.click(this.goToCart, 'Go to Cart');
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }
}
