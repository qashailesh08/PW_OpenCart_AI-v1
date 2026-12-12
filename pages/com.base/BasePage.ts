import type { Page } from '@playwright/test';
import { WebUtil } from '../../utils/webutils';
export abstract class BasePage {
  protected readonly page: Page;
  protected readonly webUtil: WebUtil;

  protected constructor(page: Page) {
    this.page = page;
    this.webUtil = new WebUtil(page);
  }
};
