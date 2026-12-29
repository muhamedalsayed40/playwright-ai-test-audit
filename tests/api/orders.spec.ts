import { delivery, products } from '../../src/data/catalogue.js';
import { newAddress, newCard } from '../../src/data/factories.js';
import { expect, test } from '../../src/fixtures/test.js';
import { expectKnownDefect } from '../../src/support/known-defect.js';
import { total } from '../../src/support/money.js';

test.describe('Orders API', () => {
  test(
    'checkout charges items plus delivery and empties the basket',
    { tag: '@smoke' },
    async ({ customer }) => {
      const product = await customer.api.product(products.unlimited);
      await customer.api.addToBasket(customer.basketId, product.id, 2);

      const orderId = await customer.api.checkout(customer.basketId, {
        addressId: await customer.api.addAddress(newAddress()),
        paymentId: await customer.api.addCard(newCard()),
        deliveryMethodId: delivery.oneDay.id,
      });

      const orders = await customer.api.orders();
      expect(orders).toHaveLength(1);
      expect(orders[0]).toMatchObject({
        orderId,
        deliveryPrice: delivery.oneDay.price,
        totalPrice: total(product.price, product.price, delivery.oneDay.price),
        products: [{ id: product.id, quantity: 2, price: product.price }],
      });
      expect((await customer.api.basket(customer.basketId)).Products).toEqual([]);
    },
  );

  test("a customer does not see another customer's orders", async ({ createCustomer }) => {
    const [buyer, stranger] = [await createCustomer(), await createCustomer()];
    const product = await buyer.api.product(products.unlimited);
    await buyer.api.addToBasket(buyer.basketId, product.id, 1);
    await buyer.api.checkout(buyer.basketId, {
      addressId: await buyer.api.addAddress(newAddress()),
      paymentId: await buyer.api.addCard(newCard()),
      deliveryMethodId: delivery.standard.id,
    });

    expect(await buyer.api.orders()).toHaveLength(1);
    expect(await stranger.api.orders()).toEqual([]);
  });

  test('order history requires signing in', async ({ api }) => {
    const response = await api.raw.orders();

    expect(response.ok(), 'no orders without a session').toBe(false);
    await expectKnownDefect('BUG-008', () => expect(response.status()).toBe(401));
  });
});
