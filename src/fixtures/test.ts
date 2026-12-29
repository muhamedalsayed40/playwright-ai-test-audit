import { test as base, type APIRequestContext } from '@playwright/test';
import { ShopApi } from '../api/shop-api.js';
import { env } from '../config/env.js';
import { newCredentials, type Credentials } from '../data/factories.js';
import { ShopApp } from '../pages/shop-app.js';

export interface Customer {
  credentials: Credentials;
  token: string;
  basketId: number;
  /** API client signed in as this customer. */
  api: ShopApi;
}

interface Fixtures {
  /** API client that is not signed in. */
  api: ShopApi;
  /** Registers and signs in a new customer. Call it again for a second, separate customer. */
  createCustomer: () => Promise<Customer>;
  /** A new customer with an empty basket, private to the test. */
  customer: Customer;
  /** The shop as an anonymous visitor. */
  app: ShopApp;
  /** The shop, already signed in as `customer` without going through the login form. */
  customerApp: ShopApp;
}

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new ShopApi(request));
  },

  createCustomer: async ({ api, playwright }, use) => {
    const contexts: APIRequestContext[] = [];
    await use(async () => {
      const credentials = newCredentials();
      await api.register(credentials);
      const session = await api.login(credentials);
      const context = await playwright.request.newContext({
        baseURL: env.baseURL,
        extraHTTPHeaders: { Authorization: `Bearer ${session.token}` },
      });
      contexts.push(context);
      return { credentials, ...session, api: new ShopApi(context) };
    });
    await Promise.all(contexts.map((context) => context.dispose()));
  },

  customer: async ({ createCustomer }, use) => {
    await use(await createCustomer());
  },

  app: async ({ page, context }, use) => {
    await context.addCookies([
      { name: 'cookieconsent_status', value: 'dismiss', url: env.baseURL },
    ]);
    await use(new ShopApp(page));
  },

  customerApp: async ({ app, context, customer }, use) => {
    // The web client keeps its session in three places, and needs all of them.
    await context.addCookies([{ name: 'token', value: customer.token, url: env.baseURL }]);
    await context.addInitScript(
      ({ token, basketId }) => {
        localStorage.setItem('token', token);
        sessionStorage.setItem('bid', String(basketId));
      },
      { token: customer.token, basketId: customer.basketId },
    );
    await use(app);
  },
});

export { expect } from '@playwright/test';
