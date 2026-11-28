import { expect, test } from '@playwright/test';
import { Routes } from '../../api/endpoints/routes';

const fixedDate = '2026-01-01T00:00:00.000Z';

test.describe('FakeStore shopping cart API CRUD workflow @api', () => {
  test('FakeStore shopping cart API CRUD workflow', async ({ request }) => {
    // 1. GET the product catalog and choose a returned product ID.
    const productsResponse = await request.get(`${Routes.BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
    expect(productsResponse.status(), 'The product catalog request should succeed').toBe(200);

    const products = await productsResponse.json();
    expect(products, 'The product catalog should be a non-empty array').toBeInstanceOf(Array);
    expect(products.length).toBeGreaterThan(0);

    const product = products[0];
    expect(product).toMatchObject({
      id: expect.any(Number),
      title: expect.any(String),
      price: expect.any(Number),
      category: expect.any(String),
    });

    // 2. Create a cart with one product from the catalog and capture its returned ID.
    const cartPayload = {
      userId: 1,
      date: fixedDate,
      products: [{ productId: product.id, quantity: 1 }],
    };
    const createResponse = await request.post(`${Routes.BASE_URL}${Routes.CREATE_CART}`, {
      data: cartPayload,
    });
    expect(createResponse.status(), 'Creating a cart should return HTTP 201').toBe(201);

    const createdCart = await createResponse.json();
    expect(createdCart).toMatchObject(cartPayload);
    expect(createdCart.id).toEqual(expect.any(Number));
    const cartId: number = createdCart.id;

    // 3. Update the created cart and verify the returned quantity and cart ID.
    const updatePath = Routes.UPDATE_CART.replace('{id}', String(cartId));
    const updateResponse = await request.put(`${Routes.BASE_URL}${updatePath}`, {
      data: {
        userId: cartPayload.userId,
        date: cartPayload.date,
        products: [{ productId: product.id, quantity: 2 }],
      },
    });
    expect(updateResponse.status(), 'Updating the cart should return HTTP 200').toBe(200);

    const updatedCart = await updateResponse.json();
    expect(updatedCart).toMatchObject({
      id: cartId,
      userId: cartPayload.userId,
      products: [{ productId: product.id, quantity: 2 }],
    });

    // 4. Delete the cart created by this workflow.
    const deletePath = Routes.DELETE_CART.replace('{id}', String(cartId));
    const deleteResponse = await request.delete(`${Routes.BASE_URL}${deletePath}`);
    expect(deleteResponse.status(), 'Deleting the cart should return HTTP 200').toBe(200);
  });
});
