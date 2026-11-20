import type { Locator, Page } from '@playwright/test';
import { WebUtil } from '../utils/webutils';

export class ProductCatalogPage {
  private readonly page: Page;
  private readonly webUtil: WebUtil;
  readonly tableHeading: Locator;
  readonly productTable: Locator;
  readonly productRows: Locator;
  readonly productCheckboxes: Locator;
  readonly paginationLinks: Locator;
  readonly activePageLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.webUtil = new WebUtil(page);
    this.tableHeading = page.getByRole('heading', { name: 'Pagination Web Table' });
    this.productTable = page.locator('#productTable');
    this.productRows = this.productTable.locator('tbody tr');
    this.productCheckboxes = this.productTable.locator('tbody input[type="checkbox"]');
    this.paginationLinks = page.locator('#pagination a');
    this.activePageLink = page.locator('#pagination a.active');
  }

  async open(): Promise<void> {
    await this.webUtil.openUrl('https://testautomationpractice.blogspot.com/');
    await this.webUtil.waitForVisibility(this.tableHeading, 'Pagination Web Table heading');
    await this.webUtil.waitForVisibility(this.productTable, 'Product catalog table');
  }

  async goToPage(pageNumber: number): Promise<void> {
    const pageLink = this.page
      .locator('#pagination')
      .getByRole('link', { name: String(pageNumber), exact: true });

    await this.webUtil.click(pageLink, `Catalog page ${pageNumber}`);
    await this.webUtil.waitForTextPresent(
      this.activePageLink,
      String(pageNumber),
      `Active catalog page ${pageNumber}`
    );
  }

  getProductRow(productId: number): Locator {
    return this.productRows.filter({
      has: this.page.getByRole('cell', { name: String(productId), exact: true }),
    });
  }

  async selectProduct(productId: number): Promise<void> {
    await this.webUtil.check(
      this.getProductRow(productId).locator('input[type="checkbox"]'),
      `Product ${productId}`
    );
  }

  async deselectProduct(productId: number): Promise<void> {
    await this.webUtil.uncheckAllCheckBoxes(
      this.getProductRow(productId).locator('input[type="checkbox"]'),
      `Product ${productId}`
    );
  }
}
