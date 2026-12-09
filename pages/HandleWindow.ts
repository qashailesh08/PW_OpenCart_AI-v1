import { Locator, Page, BrowserContext } from "@playwright/test";
import { WebUtil } from "../utils/webutils";

export class HandleWin {

    private readonly webUtil: WebUtil;
    readonly clickbuton: Locator;

    constructor(page: Page) {
        this.webUtil = new WebUtil(page);
        this.clickbuton = page.getByText("New Tab");

    }

    async openpage(): Promise<void> {
        await this.webUtil.openUrl("https://testautomationpractice.blogspot.com/");
        await this.webUtil.click(this.clickbuton, "new tabs");

    }

    async handlenewwindow():Promise<void>{
        this.webUtil.switchToWindowByTitle(,"")
    }

}