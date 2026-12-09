import { expect, type Locator, type Page } from '@playwright/test';
import { WebUtil } from '../utils/webutils';
import { env } from '../config/env';
export class SouceDemo {

    private readonly webUtil: WebUtil;
    readonly username: Locator;
    readonly password: Locator;
    readonly loginButton: Locator;
    readonly productVI: Locator;
    readonly loginError: Locator;
    readonly productDisplayed: Locator;
    readonly categerys: Locator;

    constructor(page: Page) {
        this.webUtil = new WebUtil(page);
        this.username = page.locator("//input[@id='user-name']");
        this.password = page.locator("//input[@id='password']");
        this.loginButton = page.locator("//input[@id='login-button']");
        this.productVI = page.locator("//span[text()='Products']");
        this.loginError = page.locator("//button[@type='button']")
        this.productDisplayed = page.locator("//div[text()='Sauce Labs Backpack']");
        this.categerys = page.locator("//select[@class='product_sort_container']");

    }

    // public async openHomePage() {
    //     await this.webUtil.openUrl("https://www.saucedemo.com/")

    // }
    public async openHomePage() {
        await this.webUtil.openUrl(env.saucedemo.baseUrl);
    }
    // Login using valid credentials.
    public async validLogin(user: string, password: string) {
        await this.webUtil.inputValue(this.username, user, "User Name");
        await this.webUtil.inputValue(this.password, password, "Password");
        await this.webUtil.click(this.loginButton, "Login Button");
    }
    // Verify successful login and navigation to the products page.
    // public async productNavigate() {
    //     this.validLogin("standard_user", "secret_sauce");
    //     await expect(this.productVI).toHaveText("Products");
    // }
    // Logs in with credentials from .env
    public async loginWithEnvUser() {
        await this.validLogin(env.saucedemo.username, env.saucedemo.password);
        console.log(env.saucedemo.hello);
    }

    // Verify successful login and navigation to the products page.
    public async productNavigate() {
        await this.loginWithEnvUser();
        await expect(this.productVI).toHaveText("Products");
    }

    // Login using invalid credentials and verify the error message.
    public async invalidLogin() {
        await this.validLogin("", "");
        await expect(this.loginError).toHaveText("Epic sadface: Username is required");

    }

    // Validate blank username and password scenarios.
    public async blankUser() {
        await expect(this.username).toHaveText("");
        await expect(this.password).toHaveText("");
    }


    // Verify that products are displayed.

    public async prdDisplay() {
        await expect(this.productDisplayed).toHaveText("Sauce Labs Backpack");
    }
    // Z to A
    public async categoryFilter() {
        await this.webUtil.click(this.categerys, "Z-A")
        await this.webUtil.selectByVisibleText(this.categerys, "Name (Z to A)", "cate1")
    }

    // high - low
    public async pricefilter() {
        await this.webUtil.click(this.categerys, "Z-A");
        await this.webUtil.selectByVisibleText(this.categerys, "Price (high to low)", "Hight to low")

    }

}