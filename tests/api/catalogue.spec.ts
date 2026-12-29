import { products } from '../../src/data/catalogue.js';
import { expect, test } from '../../src/fixtures/test.js';

test.describe('Catalogue API', () => {
  test('visitors can list products', { tag: '@smoke' }, async ({ api }) => {
    const catalogue = await api.searchProducts('');

    expect(catalogue.length).toBeGreaterThan(0);
    const ids = catalogue.map(({ id }) => id);
    expect(new Set(ids).size, 'every product is listed once').toBe(ids.length);
  });

  test('search ignores case', async ({ api }) => {
    const lower = await api.searchProducts('banana');
    const upper = await api.searchProducts('BANANA');

    expect(lower.map(({ name }) => name)).toContain(products.unlimited);
    expect(upper).toEqual(lower);
  });

  test('every result contains the search term', async ({ api }) => {
    const results = await api.searchProducts('juice');

    expect(results.length).toBeGreaterThan(0);
    const unrelated = results.filter(
      ({ name, description }) => !`${name} ${description}`.toLowerCase().includes('juice'),
    );
    expect(unrelated).toEqual([]);
  });

  test('a search without a match returns an empty list', async ({ api }) => {
    expect(await api.searchProducts('no-such-product')).toEqual([]);
  });
});
