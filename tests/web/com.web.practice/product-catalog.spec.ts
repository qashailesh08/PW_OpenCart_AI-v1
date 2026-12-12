import { expect, test } from '@playwright/test';
import { ProductCatalogPage } from '../../../pages/com.web.practice/ProductCatalogPage';

const firstPageProducts = [
  { id: 1, name: 'Smartphone', price: '$10.99' },
  { id: 2, name: 'Laptop', price: '$19.99' },
  { id: 3, name: 'Tablet', price: '$5.99' },
  { id: 4, name: 'Smartwatch', price: '$7.99' },
  { id: 5, name: 'Wireless Earbuds', price: '$8.99' },
];

async function expectProductRowsToHaveIds(catalog: ProductCatalogPage, ids: number[]): Promise<void> {
  await expect(catalog.productRows.locator('td:first-child')).toHaveText(ids.map(String));
}

async function expectAllProductsUnchecked(catalog: ProductCatalogPage): Promise<void> {
  for (const checkbox of await catalog.productCheckboxes.all()) {
    await expect(checkbox).not.toBeChecked();
  }
}

test.describe('Product catalog browsing and selection @web', () => {
  test('shows product details and unchecked selections on page 1 @web,@e2e', async ({ page ,context}) => {
    const catalog = new ProductCatalogPage(page,context);
    await catalog.open();

    await expect(catalog.tableHeading).toBeVisible();
    await expect(catalog.productTable).toBeVisible();
    await expect(catalog.productTable.locator('thead th')).toHaveText([
      'ID',
      'Name',
      'Price',
      'Select',
    ]);
    await expect(catalog.productRows).toHaveCount(5);

    for (const product of firstPageProducts) {
      const cells = catalog.getProductRow(product.id).locator('td');
      await expect(cells.nth(0)).toHaveText(String(product.id));
      await expect(cells.nth(1)).toHaveText(product.name);
      await expect(cells.nth(2)).toHaveText(product.price);
    }

    await expectAllProductsUnchecked(catalog);
  });

  test('navigates through the final catalog page and returns to page 1 @web,@e2e', async ({ page ,context}) => {
    const catalog = new ProductCatalogPage(page,context);
    await catalog.open();
    await expect(catalog.activePageLink).toHaveText('1');

    for (const pageNumber of [2, 3, 4]) {
      await catalog.goToPage(pageNumber);
      await expect(catalog.activePageLink).toHaveText(String(pageNumber));
      await expectProductRowsToHaveIds(
        catalog,
        Array.from({ length: 5 }, (_, index) => (pageNumber - 1) * 5 + index + 1)
      );
      await expect(catalog.productRows).toHaveCount(5);
    }

    const lastProductCells = catalog.getProductRow(20).locator('td');
    await expect(lastProductCells.nth(1)).toHaveText('Wireless Mouse 20');
    await expect(lastProductCells.nth(2)).toHaveText('$17.99');
    await expect(catalog.paginationLinks).toHaveText(['1', '2', '3', '4']);

    await catalog.goToPage(1);
    await expect(catalog.activePageLink).toHaveText('1');
    await expectProductRowsToHaveIds(catalog, [1, 2, 3, 4, 5]);
  });

  test('selects and deselects the Smartphone product @web, @e2e', async ({ page ,context}) => {
    const catalog = new ProductCatalogPage(page,context);
    await catalog.open();
    await expectProductRowsToHaveIds(catalog, [1, 2, 3, 4, 5]);
    await expectAllProductsUnchecked(catalog);

    await catalog.selectProduct(1);
    await expect(catalog.getProductRow(1).locator('input[type="checkbox"]')).toBeChecked();
    for (const productId of [2, 3, 4, 5]) {
      await expect(catalog.getProductRow(productId).locator('input[type="checkbox"]')).not.toBeChecked();
    }
    await expect(catalog.getProductRow(1).locator('td')).toHaveText([
      '1',
      'Smartphone',
      '$10.99',
      '',
    ]);

    await catalog.deselectProduct(1);
    await expectAllProductsUnchecked(catalog);
  });

  test('selects multiple products independently on page 4 @web, @e2e', async ({ page ,context}) => {
    const catalog = new ProductCatalogPage(page,context);
    await catalog.open();
    await catalog.goToPage(4);
    await expectProductRowsToHaveIds(catalog, [16, 17, 18, 19, 20]);
    await expectAllProductsUnchecked(catalog);

    await catalog.selectProduct(16);
    await catalog.selectProduct(20);
    await expect(catalog.getProductRow(16).locator('input[type="checkbox"]')).toBeChecked();
    await expect(catalog.getProductRow(20).locator('input[type="checkbox"]')).toBeChecked();
    for (const productId of [17, 18, 19]) {
      await expect(catalog.getProductRow(productId).locator('input[type="checkbox"]')).not.toBeChecked();
    }

    await catalog.deselectProduct(16);
    await expect(catalog.getProductRow(16).locator('input[type="checkbox"]')).not.toBeChecked();
    await expect(catalog.getProductRow(20).locator('input[type="checkbox"]')).toBeChecked();

    await catalog.deselectProduct(20);
    await expectAllProductsUnchecked(catalog);
  });
});
