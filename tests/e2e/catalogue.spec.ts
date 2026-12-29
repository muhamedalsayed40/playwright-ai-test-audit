import { expect, test } from '../../src/fixtures/test.js';

test.describe('Product search', () => {
  test(
    'search shows exactly the products the API returns',
    { tag: '@smoke' },
    async ({ api, app }) => {
      const expected = await api.searchProducts('melon');
      expect(expected.length).toBeGreaterThan(0);

      await app.catalogue.goto();
      await app.header.search('melon');

      await expect(app.catalogue.products).toHaveCount(expected.length);
      for (const { name } of expected) {
        await expect(app.catalogue.product(name)).toBeVisible();
      }
    },
  );

  test('a search without a match explains that nothing was found', async ({ app }) => {
    await app.catalogue.goto();
    await app.header.search('no-such-product');

    await expect(app.catalogue.emptyState).toBeVisible();
    await expect(app.catalogue.products).toHaveCount(0);
  });
});
