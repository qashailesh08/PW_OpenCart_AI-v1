import { test } from "@playwright/test";

test("Banner", async ({ page }) => {
    await page.goto("https://www.bannerbuzz.com/");
});