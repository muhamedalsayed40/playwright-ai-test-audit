import { delivery, products } from '../../src/data/catalogue.js';
import { newAddress, newCard } from '../../src/data/factories.js';
import { expect } from '../../src/fixtures/test.js';
import { formatPrice, total } from '../../src/support/money.js';
import { compare, type Shop } from './compare.js';

// The drafts below are wrong on purpose. See docs/what-ai-gets-wrong.md.

async function addToBasketByApi({ customer }: Shop, quantity: number): Promise<void> {
  const { id } = await customer.api.product(products.unlimited);
  await customer.api.addToBasket(customer.basketId, id, quantity);
}

compare('AI-01 login', {
  mistake: 'an assertion that only runs if the feature works',
  // The shop lets the customer in with a wrong password.
  breakShop: async ({ app, customer }) => {
    const { token, basketId, credentials } = customer;
    await app.page.route('**/rest/user/login', (route) =>
      route.fulfill({
        json: { authentication: { token, bid: basketId, umail: credentials.email } },
      }),
    );
  },
  draft: async ({ app, customer }) => {
    await app.login.goto();
    await app.login.login({ ...customer.credentials, password: 'wrong' });
    if (await app.login.error.isVisible()) {
      await expect(app.login.error).toHaveText('Invalid email or password.');
    }
  },
  reviewed: async ({ app, customer }) => {
    await app.login.goto();
    await app.login.login({ ...customer.credentials, password: 'wrong' });
    await expect(app.login.error).toHaveText('Invalid email or password.');
  },
});

compare('AI-02 add to basket', {
  mistake: 'a check that is true for every locator',
  // Adding a product fails on the server.
  breakShop: async ({ app }) => {
    await app.page.route('**/api/BasketItems/**', (route) => route.fulfill({ status: 500 }));
  },
  draft: async ({ app }) => {
    await app.catalogue.goto();
    await app.catalogue.addToBasket(products.unlimited);
    // A locator is an object, so this is truthy whether or not the message exists.
    expect(app.catalogue.addedMessage(products.unlimited)).toBeTruthy();
  },
  reviewed: async ({ app }) => {
    await app.catalogue.goto();
    await app.catalogue.addToBasket(products.unlimited);
    await expect(app.catalogue.addedMessage(products.unlimited)).toBeVisible();
  },
});

compare('AI-03 basket total', {
  mistake: 'an expected value taken from the page under test',
  arrange: (shop) => addToBasketByApi(shop, 2),
  // The basket charges ten times the catalogue price.
  breakShop: async ({ app }) => {
    await app.page.route('**/rest/basket/*', async (route) => {
      const response = await route.fetch();
      const body = (await response.json()) as { data: { Products: { price: number }[] } };
      for (const product of body.data.Products) product.price *= 10;
      await route.fulfill({ response, json: body });
    });
  },
  draft: async ({ app }) => {
    await app.basket.goto();
    const row = app.basket.item(products.unlimited);
    const shownPrice = parseFloat(await row.getByRole('cell').nth(3).innerText());
    await expect(app.basket.totalPrice).toContainText(String(shownPrice * 2));
  },
  reviewed: async ({ app, customer }) => {
    const { price } = await customer.api.product(products.unlimited);
    await app.basket.goto();
    await expect(app.basket.totalPrice).toContainText(formatPrice(total(price, price)));
  },
});

async function payForBasket({ app, customer }: Shop): Promise<void> {
  const address = newAddress();
  await customer.api.addAddress(address);
  await customer.api.addCard(newCard());
  await app.basket.goto();
  await app.basket.checkoutButton.click();
  await app.checkout.chooseAddress(address.fullName);
  await app.checkout.chooseDelivery(delivery.standard.name);
  await app.checkout.chooseCard('1111');
  await app.checkout.placeOrderButton.click();
}

compare('AI-04 checkout', {
  mistake: 'trusting the success message',
  arrange: (shop) => addToBasketByApi(shop, 1),
  // The shop confirms the order but never stores it.
  breakShop: async ({ app }) => {
    await app.page.route('**/rest/basket/*/checkout', (route) =>
      route.fulfill({ json: { orderConfirmation: 'lost-order' } }),
    );
  },
  draft: async (shop) => {
    await payForBasket(shop);
    await expect(shop.app.checkout.confirmation).toBeVisible();
  },
  reviewed: async (shop) => {
    await payForBasket(shop);
    await expect(shop.app.checkout.confirmation).toBeVisible();
    expect(await shop.customer.api.orders()).toHaveLength(1);
  },
});
