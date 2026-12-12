import { test ,expect} from "@playwright/test";
test.describe('High Priority Tests', () => {

    test('Login functionality', async ({ page }) => {
        console.log("Hi , I am High Priority Login module")
    });

    test('Payment functionality', async ({ page }) => {
        console.log("Hi , I am High Priority Payement module")
    });

});

test.describe('Low Priority Tests', () => {

    test('Footer validation', async ({ page }) => {
        console.log("Hi , I am Low Priority Footer module")
    });
    test('Verify login functionality @smoke @critical', async ({ page }) => {
        await page.goto('https://www.saucedemo.com/');
        await expect(page).toHaveTitle(/Swag Labs/);
    });

    test('Verify product sorting @regression', async ({ page }) => {
        await page.goto('https://www.saucedemo.com/');
    });

    test('Verify checkout functionality @sanity @critical', async ({ page }) => {
        await page.goto('https://www.saucedemo.com/');
    });
});