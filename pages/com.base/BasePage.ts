// import type { Page } from '@playwright/test';
// import { webutil } from '../../utils/webutils';
// export abstract class BasePage {
//   protected readonly page: Page;
//   protected readonly webutil: webutil;

//   protected constructor(page: Page) {
//     this.page = page;
//     this.webutil = new webutil(page);
//   }
// };


import { BrowserContext, Page } from '@playwright/test';
import { WebUtil } from '../../utils/webutils';

export class BasePage {

    protected page: Page;
    protected context: BrowserContext;
    protected webutil: WebUtil;

    constructor(page: Page, context: BrowserContext) {

        this.page = page;
        this.context = context;

        // Initialize webutil for current page
        this.webutil = new WebUtil(this.page);
    }

    // =====================================
    // Navigation Methods
    // =====================================

    async navigateTo(url: string): Promise<void> {
        await this.webutil.openUrl(url);
    }

    async getCurrentURL(): Promise<string> {
        return this.webutil.getCurrentURL();
    }

    async getPageTitle(): Promise<string> {
        return this.webutil.getPageTitle();
    }

    async maximizeWindow(): Promise<void> {
        await this.webutil.maximize();
    }

    // =====================================
    // Window / Tab Handling
    // =====================================

    async getAllWindows(): Promise<Page[]> {
        return this.context.pages();
    }

    async getWindowCount(): Promise<number> {
        return this.context.pages().length;
    }

    async switchToWindowByTitle(title: string): Promise<BasePage> {

        const targetPage =
            await this.webutil.switchToWindowByTitle(this.context, title);

        return new BasePage(targetPage, this.context);
    }

    async switchToWindowByPartialTitle(title: string): Promise<BasePage> {

        const targetPage =
            await this.webutil.switchToWindowByTitle(this.context, title);

        return new BasePage(targetPage, this.context);
    }

    async waitForNewWindow(trigger: () => Promise<unknown>): Promise<BasePage> {

        const newPage = await this.webutil.waitForNewWindow(
            this.context,
            trigger
        );

        return new BasePage(newPage, this.context);
    }

    async closeCurrentWindow(): Promise<void> {
        await this.webutil.closeWindow();
    }

    async closeAllWindows(): Promise<void> {
        await this.webutil.quit(this.context);
    }

    // =====================================
    // Page Access
    // =====================================

    getPage(): Page {
        return this.page;
    }

    getContext(): BrowserContext {
        return this.context;
    }

    getwebutil(): WebUtil {
        return this.webutil;
    }
}

