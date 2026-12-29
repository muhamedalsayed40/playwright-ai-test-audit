import type { Customer } from '../../src/fixtures/test.js';
import { expect, test } from '../../src/fixtures/test.js';
import type { ShopApp } from '../../src/pages/shop-app.js';
import { isAssertionError } from '../../src/support/known-defect.js';

export interface Shop {
  app: ShopApp;
  customer: Customer;
}

interface Comparison {
  /** What the AI-style draft gets wrong. */
  mistake: string;
  /** Optional state both versions start from. */
  arrange?: (shop: Shop) => Promise<void>;
  /** Breaks the shop in the way the test is supposed to notice. */
  breakShop: (shop: Shop) => Promise<void>;
  /** Looks reasonable, and is green. */
  draft: (shop: Shop) => Promise<void>;
  /** The same intent after review. */
  reviewed: (shop: Shop) => Promise<void>;
}

/**
 * Puts a drafted test and its reviewed version through the same working and broken shop.
 * A test is only worth keeping if it can fail, so the broken shop is the one that counts.
 */
export function compare(name: string, comparison: Comparison): void {
  const { mistake, arrange, breakShop, draft, reviewed } = comparison;

  test.describe(`${name}: ${mistake}`, () => {
    test.beforeEach(async ({ customerApp: app, customer }) => {
      await arrange?.({ app, customer });
    });

    test.afterEach(async ({ page }) => {
      // A planted bug can still be answering a request when the test ends.
      await page.unrouteAll({ behavior: 'ignoreErrors' });
    });

    test('working shop: the draft passes', async ({ customerApp: app, customer }) => {
      await draft({ app, customer });
    });

    test('working shop: the reviewed test passes', async ({ customerApp: app, customer }) => {
      await reviewed({ app, customer });
    });

    test('broken shop: the draft still passes and misses the bug', async ({
      customerApp: app,
      customer,
    }) => {
      await breakShop({ app, customer });
      await draft({ app, customer });
    });

    test('broken shop: the reviewed test fails and catches the bug', async ({
      customerApp: app,
      customer,
    }) => {
      await breakShop({ app, customer });
      const error: unknown = await reviewed({ app, customer }).then(
        () => undefined,
        (reason: unknown) => reason,
      );
      // It must fail on an assertion. A timeout or a typo would prove nothing.
      expect(isAssertionError(error), `expected a failed assertion, got: ${String(error)}`).toBe(
        true,
      );
    });
  });
}
