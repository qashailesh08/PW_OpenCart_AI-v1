import 'dotenv/config';
import { expect, test } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import cartSchema from '../../api/schemas/dummyjson-cart.schema.json';
import productsSchema from '../../api/schemas/dummyjson-products.schema.json';
import { DummyJsonRoutes as Routes } from '../../api/endpoints/dummyJsonRoutes';
import { SchemaValidator } from '../../utils/schemaValidator';

interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
}

interface ProductList {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

interface CartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
}

interface Cart {
  id: number;
  userId: number;
  products: CartProduct[];
  total: number;
  discountedTotal: number;
  totalProducts: number;
  totalQuantity: number;
  isDeleted?: boolean;
}

async function readJson<T>(response: Awaited<ReturnType<APIRequestContext['get']>>): Promise<T> {
  return (await response.json()) as T;
}

function loginCredentials(): { username: string; password: string } {
  const { DUMMYJSON_USERNAME: username, DUMMYJSON_PASSWORD: password } = process.env;
  if (!username || !password) {
    throw new Error('Set DUMMYJSON_USERNAME and DUMMYJSON_PASSWORD to run successful authentication API tests.');
  }
  return { username, password };
}

test.describe('DummyJSON authentication API @api', () => {
  test('authenticates with configured credentials without exposing tokens', async ({ request }) => {
    const response = await request.post(`${Routes.BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: { ...loginCredentials(), expiresInMins: 5 },
    });

    expect(response.status()).toBe(200);
    const body = await readJson<Record<string, unknown>>(response);
    expect(body.id).toEqual(expect.any(Number));
    expect(body.username).toEqual(process.env.DUMMYJSON_USERNAME);
    expect(body.accessToken).toEqual(expect.any(String));
    expect((body.accessToken as string).length).toBeGreaterThan(0);
    expect(body.refreshToken).toEqual(expect.any(String));
  });

  test('rejects invalid credentials', async ({ request }) => {
    const response = await request.post(`${Routes.BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: { username: 'invalid-test-user', password: 'invalid-test-password' },
    });

    expect(response.status()).toBe(400);
    const body = await readJson<{ message?: string }>(response);
    expect(body.message).toMatch(/invalid credentials/i);
  });

  for (const [scenario, data] of [
    ['missing username', { password: 'any-password' }],
    ['missing password', { username: 'any-user' }],
    ['empty username and password', { username: '', password: '' }],
  ] as const) {
    test(`rejects ${scenario}`, async ({ request }) => {
      const response = await request.post(`${Routes.BASE_URL}${Routes.AUTH_LOGIN}`, { data });
      expect(response.status()).toBe(400);
      const body = await readJson<{ message?: string }>(response);
      expect(body.message).toEqual(expect.any(String));
      expect(body.message?.length).toBeGreaterThan(0);
    });
  }
});

test.describe('DummyJSON products API @api', () => {
  test('returns a valid product collection and schema', async ({ request }) => {
    const response = await request.get(`${Routes.BASE_URL}${Routes.PRODUCTS}`);
    expect(response.status()).toBe(200);

    const body = await readJson<ProductList>(response);
    expect(SchemaValidator.validateSchema(productsSchema, body)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);
    for (const product of body.products) {
      expect(product.id).toBeGreaterThan(0);
      expect(product.title.trim().length).toBeGreaterThan(0);
      expect(Number.isFinite(product.price)).toBe(true);
      expect(product.price).toBeGreaterThanOrEqual(0);
    }
  });

  test('supports pagination and sorts the complete returned product list', async ({ request }) => {
    const pageResponse = await request.get(`${Routes.BASE_URL}${Routes.PRODUCTS}`, {
      params: { limit: 5, skip: 5 },
    });
    expect(pageResponse.status()).toBe(200);
    const page = await readJson<ProductList>(pageResponse);
    expect(page.products).toHaveLength(5);
    expect(page.skip).toBe(5);
    expect(page.limit).toBe(5);

    const sortResponse = await request.get(`${Routes.BASE_URL}${Routes.PRODUCTS}`, {
      params: { sortBy: 'title', order: 'asc', limit: 10 },
    });
    expect(sortResponse.status()).toBe(200);
    const sorted = await readJson<ProductList>(sortResponse);
    expect(sorted.products.map((product) => product.title)).toEqual(
      [...sorted.products]
        .map((product) => product.title)
        .sort((left, right) => left.localeCompare(right))
    );
  });

  test('filters products by category and returns available categories', async ({ request }) => {
    const response = await request.get(
      `${Routes.BASE_URL}${Routes.PRODUCTS_BY_CATEGORY('smartphones')}`
    );
    expect(response.status()).toBe(200);
    const body = await readJson<ProductList>(response);
    expect(body.products.length).toBeGreaterThan(0);
    expect(body.products.every((product) => product.category === 'smartphones')).toBe(true);

    const categoriesResponse = await request.get(
      `${Routes.BASE_URL}${Routes.PRODUCTS_CATEGORIES}`
    );
    expect(categoriesResponse.status()).toBe(200);
    const categories = await readJson<string[]>(categoriesResponse);
    expect(categories).toContain('smartphones');
  });

  test('returns a not-found response for an unknown product ID', async ({ request }) => {
    const response = await request.get(`${Routes.BASE_URL}${Routes.PRODUCT_BY_ID(999999)}`);
    expect(response.status()).toBe(404);
    const body = await readJson<{ message?: string }>(response);
    expect(body.message).toEqual(expect.any(String));
    expect(body.message?.length).toBeGreaterThan(0);
  });
});

test.describe('DummyJSON carts API @api', () => {
  test('returns carts and validates a cart response schema', async ({ request }) => {
    const response = await request.get(`${Routes.BASE_URL}${Routes.CARTS}`);
    expect(response.status()).toBe(200);
    const body = await readJson<{ carts: Cart[]; total: number; skip: number; limit: number }>(response);
    expect(body.carts.length).toBeGreaterThan(0);
    expect(body.total).toBeGreaterThan(0);
    expect(SchemaValidator.validateSchema(cartSchema, body.carts[0])).toBe(true);
  });

  test('returns a cart by ID and carts belonging to a user', async ({ request }) => {
    const response = await request.get(`${Routes.BASE_URL}${Routes.CART_BY_ID(1)}`);
    expect(response.status()).toBe(200);
    const cart = await readJson<Cart>(response);
    expect(cart.id).toBe(1);
    expect(SchemaValidator.validateSchema(cartSchema, cart)).toBe(true);

    const userResponse = await request.get(
      `${Routes.BASE_URL}${Routes.CARTS_BY_USER(cart.userId)}`
    );
    expect(userResponse.status()).toBe(200);
    const userCarts = await readJson<{ carts: Cart[] }>(userResponse);
    expect(userCarts.carts.length).toBeGreaterThan(0);
    expect(userCarts.carts.every((userCart) => userCart.userId === cart.userId)).toBe(true);
  });

  test('supports cart pagination and sorting by total', async ({ request }) => {
    const pageResponse = await request.get(`${Routes.BASE_URL}${Routes.CARTS}`, {
      params: { limit: 5, skip: 5 },
    });
    expect(pageResponse.status()).toBe(200);
    const page = await readJson<{ carts: Cart[]; skip: number; limit: number }>(pageResponse);
    expect(page.carts).toHaveLength(5);
    expect(page.skip).toBe(5);
    expect(page.limit).toBe(5);

    const sortResponse = await request.get(`${Routes.BASE_URL}${Routes.CARTS}`, {
      params: { sortBy: 'total', order: 'asc', limit: 10 },
    });
    expect(sortResponse.status()).toBe(200);
    const sorted = await readJson<{ carts: Cart[] }>(sortResponse);
    expect(sorted.carts.map((cart) => cart.total)).toEqual(
      [...sorted.carts].map((cart) => cart.total).sort((left, right) => left - right)
    );
  });

  test('creates a simulated cart with the requested product and quantity', async ({ request }) => {
    const response = await request.post(`${Routes.BASE_URL}${Routes.ADD_CART}`, {
      data: { userId: 1, products: [{ id: 1, quantity: 2 }] },
    });
    expect(response.status()).toBe(201);
    const cart = await readJson<Cart>(response);
    expect(cart.userId).toBe(1);
    expect(cart.products).toContainEqual(
      expect.objectContaining({ id: 1, quantity: 2 })
    );
    expect(SchemaValidator.validateSchema(cartSchema, cart)).toBe(true);
  });

  test('updates a simulated cart product quantity', async ({ request }) => {
    const response = await request.put(`${Routes.BASE_URL}${Routes.UPDATE_CART(1)}`, {
      data: { products: [{ id: 1, quantity: 3 }] },
    });
    expect(response.status()).toBe(200);
    const cart = await readJson<Cart>(response);
    expect(cart.id).toBe(1);
    expect(cart.products).toContainEqual(
      expect.objectContaining({ id: 1, quantity: 3 })
    );
  });

  test('marks a cart deleted in the simulated delete response', async ({ request }) => {
    const response = await request.delete(`${Routes.BASE_URL}${Routes.DELETE_CART(1)}`);
    expect(response.status()).toBe(200);
    const body = await readJson<Cart>(response);
    expect(body.id).toBe(1);
    expect(body.isDeleted).toBe(true);
  });

  test('returns not found for an unknown cart ID', async ({ request }) => {
    const response = await request.get(`${Routes.BASE_URL}${Routes.CART_BY_ID(999999)}`);
    expect(response.status()).toBe(404);
    const body = await readJson<{ message?: string }>(response);
    expect(body.message).toEqual(expect.any(String));
  });
});
