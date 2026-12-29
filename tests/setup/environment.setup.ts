import { env } from '../../src/config/env.js';
import { expect, test as setup } from '../../src/fixtures/test.js';

// Every project depends on this, so a missing or wrong shop gives one clear failure, not fifty.
setup('the expected shop version is running', async ({ api }) => {
  expect(await api.version()).toBe(env.shopVersion);
});
