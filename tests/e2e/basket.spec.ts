import { products } from '../../src/data/catalogue.js';
import { expect, test } from '../../src/fixtures/test.js';
import { expectKnownDefect } from '../../src/support/known-defect.js';
import { formatPrice, total } from '../../src/support/money.js';

test.describe('Basket', () => {
  test(
    'a product added from the catalogue is in the basket',
    { tag: '@smoke' },
    async ({ customerApp: app }) => {
      await app.catalogue.goto();
      await app.header.search('banana');
      await app.catalogue.addToBasket(products.unlimited);
      await expect(app.catalogue.addedMessage(products.unlimited)).toBeVisible();

      await app.header.basketButton.click();

      await expect(app.basket.items).toHaveCount(1);
      await expect(app.basket.quantity(products.unlimited)).toHaveText('1');
    },
  );

  test('changing the quantity updates the total', async ({ customerApp: app, customer }) => {
    const { id, price } = await customer.api.product(products.unlimited);
    await customer.api.addToBasket(customer.basketId, id, 1);
    await app.basket.goto();
    await expect(app.basket.totalPrice).toContainText(formatPrice(price));

    await app.basket.increase(products.unlimited);
    await expect(app.basket.quantity(products.unlimited)).toHaveText('2');
    await expect(app.basket.totalPrice).toContainText(formatPrice(total(price, price)));

    await app.basket.decrease(products.unlimited);
    await expect(app.basket.quantity(products.unlimited)).toHaveText('1');
    await expect(app.basket.totalPrice).toContainText(formatPrice(price));
  });

  test('removing the last item disables checkout', async ({ customerApp: app, customer }) => {
    const { id } = await customer.api.product(products.unlimited);
    await customer.api.addToBasket(customer.basketId, id, 1);
    await app.basket.goto();
    await expect(app.basket.checkoutButton).toBeEnabled();

    await app.basket.remove(products.unlimited);

    await expect(app.basket.items).toHaveCount(0);
    await expect(app.basket.checkoutButton).toBeDisabled();
  });

  test('the total is shown as a price with two decimals', async ({
    customerApp: app,
    customer,
  }) => {
    const { id, price } = await customer.api.product(products.roundingSensitive);
    await customer.api.addToBasket(customer.basketId, id, 3);
    await app.basket.goto();
    await expect(app.basket.quantity(products.roundingSensitive)).toHaveText('3');
    await expect(app.basket.totalPrice).toContainText('¤');

    const shown = await app.basket.totalPrice.innerText();
    await expectKnownDefect('BUG-006', () =>
      expect(shown).toContain(formatPrice(total(price, price, price))),
    );
  });
});
