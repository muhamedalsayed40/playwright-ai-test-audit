import { products, purchaseLimit } from '../../src/data/catalogue.js';
import { expect, test } from '../../src/fixtures/test.js';
import { expectKnownDefect } from '../../src/support/known-defect.js';

test.describe('Basket API', () => {
  test(
    'a basket keeps the products and quantities added to it',
    { tag: '@smoke' },
    async ({ customer }) => {
      const limited = await customer.api.product(products.limited);
      const unlimited = await customer.api.product(products.unlimited);

      await customer.api.addToBasket(customer.basketId, limited.id, 2);
      await customer.api.addToBasket(customer.basketId, unlimited.id, 1);

      const basket = await customer.api.basket(customer.basketId);
      const contents = basket.Products.map(({ name, BasketItem }) => [name, BasketItem.quantity]);
      expect(contents).toHaveLength(2);
      expect(contents).toEqual(
        expect.arrayContaining([
          [products.limited, 2],
          [products.unlimited, 1],
        ]),
      );
    },
  );

  test('a removed item leaves the basket', async ({ customer }) => {
    const product = await customer.api.product(products.unlimited);
    const item = await customer.api.addToBasket(customer.basketId, product.id, 1);

    await expect(await customer.api.raw.removeBasketItem(item.id)).toBeOK();

    expect((await customer.api.basket(customer.basketId)).Products).toEqual([]);
  });

  test('the purchase limit itself is accepted', async ({ customer }) => {
    const product = await customer.api.product(products.limited);
    const item = await customer.api.addToBasket(customer.basketId, product.id, purchaseLimit);

    expect(item.quantity).toBe(purchaseLimit);
  });

  test('one more than the purchase limit is rejected', async ({ customer }) => {
    const product = await customer.api.product(products.limited);
    const response = await customer.api.raw.addToBasket(
      customer.basketId,
      product.id,
      purchaseLimit + 1,
    );

    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({
      error: `You can order only up to ${purchaseLimit} items of this product.`,
    });
    expect((await customer.api.basket(customer.basketId)).Products).toEqual([]);
  });

  test('a basket cannot be read without signing in', async ({ api, customer }) => {
    expect((await api.raw.basket(customer.basketId)).status()).toBe(401);
  });

  test("a customer cannot read another customer's basket", async ({ createCustomer }) => {
    const [owner, stranger] = [await createCustomer(), await createCustomer()];

    const response = await stranger.api.raw.basket(owner.basketId);

    await expectKnownDefect('BUG-001', () => expect(response.status()).toBe(403));
  });

  test("a customer cannot change another customer's basket", async ({ createCustomer }) => {
    const [owner, stranger] = [await createCustomer(), await createCustomer()];
    const product = await owner.api.product(products.unlimited);
    const item = await owner.api.addToBasket(owner.basketId, product.id, 1);

    await stranger.api.raw.updateBasketItem(item.id, 3);

    // Checks the owner's data and not the status code, because the data is what matters.
    const basket = await owner.api.basket(owner.basketId);
    await expectKnownDefect('BUG-002', () =>
      expect(basket.Products[0]?.BasketItem.quantity).toBe(1),
    );
  });

  test('a negative quantity is rejected', async ({ customer }) => {
    const product = await customer.api.product(products.unlimited);

    const response = await customer.api.raw.addToBasket(customer.basketId, product.id, -5);

    await expectKnownDefect('BUG-003', () => expect(response.status()).toBe(400));
  });

  test('adding the same product twice is not a server error', async ({ customer }) => {
    const product = await customer.api.product(products.unlimited);
    await customer.api.addToBasket(customer.basketId, product.id, 1);

    const response = await customer.api.raw.addToBasket(customer.basketId, product.id, 1);

    await expectKnownDefect('BUG-005', () => expect(response.status()).toBeLessThan(500));
  });
});
