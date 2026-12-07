import { expect, type Locator, type Page } from '@playwright/test';
import { test } from "@playwright/test";
import { SouceDemo } from "../../pages/souce-demo-page";
test.only("TAST:1 Valid Login @sanity", async ({ page }) => {
    const sause = new SouceDemo(page);
    sause.openHomePage();
    sause.validLogin("standard_user","secret_sauce")

})

test("TAST:1  Verify successful login and navigation to the products page @sanity", async ({ page }) => {
    const sause = new SouceDemo(page);
    sause.openHomePage();
    sause.productNavigate();
})
