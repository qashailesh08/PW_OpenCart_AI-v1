import type { BrowserContext, Locator, Page } from "@playwright/test";
import { BasePage } from '../../pages/com.base/BasePage';

export class HandleWin extends BasePage {

    readonly clickbuton: Locator;

    constructor(page: Page,context:BrowserContext) {
        super(page,context);
        this.clickbuton = page.getByText("New Tab");

    }

    async openpage(): Promise<void> {
        await this.webutil.openUrl("https://testautomationpractice.blogspot.com/");
        await this.webutil.click(this.clickbuton, "new tabs");

    }

    async handlenewwindow(context: BrowserContext, expectedTitle: string): Promise<Page> {
        return this.webutil.switchToWindowByTitle(context, expectedTitle);
    }

}