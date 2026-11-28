import { expect } from '@playwright/test';
import type { InventoryProduct } from '../pages/SauceDemoInventoryPage';

export function expectProductSort(
  actual: InventoryProduct[],
  sort: 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc'
): void {
  const expected = [...actual].sort((left, right) => {
    const primary =
      sort.startsWith('name')
        ? left.name.localeCompare(right.name)
        : left.priceCents - right.priceCents;
    const direction = sort.endsWith('desc') ? -1 : 1;
    return primary === 0 ? 0 : primary * direction;
  });

  expect(
    actual.map(({ name, price }) => ({ name, price })),
    `All products should be ordered by ${sort}`
  ).toEqual(expected.map(({ name, price }) => ({ name, price })));
}

function toCents(amount: string): number {
  const match = amount.match(/-?\d+(?:\.\d{1,2})?/);
  if (!match) {
    throw new Error(`Could not parse a currency amount from "${amount}"`);
  }
  return Math.round(Number(match[0]) * 100);
}

export function expectOrderTotal(subtotal: string, tax: string, total: string): void {
  const subtotalCents = toCents(subtotal);
  const taxCents = toCents(tax);
  const totalCents = toCents(total);

  expect(totalCents, 'Final order total should equal subtotal plus tax').toBe(
    subtotalCents + taxCents
  );
}
