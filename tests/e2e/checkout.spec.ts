import { delivery, products } from '../../src/data/catalogue.js';
import { newAddress, newCard } from '../../src/data/factories.js';
import { expect, test } from '../../src/fixtures/test.js';
import { formatPrice, total } from '../../src/support/money.js';

test.describe('Checkout', () => {
  test(
    'a customer can pay for an order by card',
    { tag: '@smoke' },
    async ({ customerApp: app, customer }) => {
      // Arranged through the API: this test is about checkout, not about filling a basket.
      const address = newAddress();
      const product = await customer.api.product(products.unlimited);
      await customer.api.addToBasket(customer.basketId, product.id, 2);
      await customer.api.addAddress(address);
      await customer.api.addCard(newCard());
      const itemsPrice = total(product.price, product.price);
      const orderTotal = total(itemsPrice, delivery.oneDay.price);

      await app.basket.goto();
      await app.basket.checkoutButton.click();
      await app.checkout.chooseAddress(address.fullName);
      await app.checkout.chooseDelivery(delivery.oneDay.name);
      await app.checkout.chooseCard('1111');

      await test.step('the summary adds up before paying', async () => {
        await expect(app.checkout.summaryLine('Items')).toContainText(formatPrice(itemsPrice));
        await expect(app.checkout.summaryLine('Delivery')).toContainText(
          formatPrice(delivery.oneDay.price),
        );
        await expect(app.checkout.summaryLine('Total Price')).toContainText(
          formatPrice(orderTotal),
        );
      });

      await app.checkout.placeOrderButton.click();
      await expect(app.checkout.confirmation).toBeVisible();

      // The confirmation page could be wrong about what was stored, so check the order itself.
      const orders = await customer.api.orders();
      expect(orders).toHaveLength(1);
      expect(orders[0]).toMatchObject({
        totalPrice: orderTotal,
        products: [{ name: product.name, quantity: 2 }],
      });
      expect(app.page.url()).toContain(orders[0]?.orderId);
    },
  );
});
