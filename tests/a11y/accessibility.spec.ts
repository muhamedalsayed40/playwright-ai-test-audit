import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { products } from '../../src/data/catalogue.js';
import { expect, test } from '../../src/fixtures/test.js';
import { expectKnownDefect, type BugId } from '../../src/support/known-defect.js';

/**
 * Checks the page for critical WCAG A and AA violations. Known ones are listed per rule, so a new
 * violation on the same page still fails the test.
 */
async function checkAccessibility(page: Page, known: Record<string, BugId>): Promise<void> {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  await test.info().attach('axe-violations.json', {
    body: JSON.stringify(violations, null, 2),
    contentType: 'application/json',
  });

  const critical = violations.filter(({ impact }) => impact === 'critical').map(({ id }) => id);
  expect(critical.filter((rule) => !(rule in known))).toEqual([]);
  for (const [rule, bugId] of Object.entries(known)) {
    await expectKnownDefect(bugId, () => expect(critical).not.toContain(rule));
  }
}

test.describe('Accessibility', () => {
  test('login has no new critical violations', async ({ app }) => {
    await app.login.goto();
    await expect(app.login.email).toBeVisible();

    await checkAccessibility(app.page, { label: 'BUG-009' });
  });

  test('basket has no new critical violations', async ({ customerApp: app, customer }) => {
    const { id } = await customer.api.product(products.unlimited);
    await customer.api.addToBasket(customer.basketId, id, 1);
    await app.basket.goto();
    await expect(app.basket.items).toHaveCount(1);

    await checkAccessibility(app.page, {
      label: 'BUG-009',
      'button-name': 'BUG-007',
      'aria-required-children': 'BUG-007',
    });
  });
});
