import { newCredentials } from '../../src/data/factories.js';
import { expect, test } from '../../src/fixtures/test.js';
import { expectKnownDefect } from '../../src/support/known-defect.js';

test.describe('Authentication API', () => {
  test(
    'a registered customer can sign in and gets a basket',
    { tag: '@smoke' },
    async ({ api }) => {
      const credentials = newCredentials();
      const user = await api.register(credentials);
      expect(user.email).toBe(credentials.email);

      const session = await api.login(credentials);
      expect(session.basketId).toBeGreaterThan(0);
    },
  );

  test('registration never returns the password', async ({ api }) => {
    const credentials = newCredentials();
    const response = await api.raw.register(credentials);

    expect(response.status()).toBe(201);
    const body = await response.text();
    expect(body).not.toContain(credentials.password);
    expect(body).not.toMatch(/"password"/i);
  });

  test('an email address can be registered only once', async ({ api }) => {
    const credentials = newCredentials();
    await api.register(credentials);

    const response = await api.raw.register(credentials);

    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({
      errors: [{ field: 'email', message: 'email must be unique' }],
    });
  });

  test('a wrong password and an unknown email give the same answer', async ({ api, customer }) => {
    const wrongPassword = await api.raw.login({ ...customer.credentials, password: 'wrong' });
    const unknownEmail = await api.raw.login(newCredentials());

    expect(wrongPassword.status()).toBe(401);
    expect(unknownEmail.status()).toBe(401);
    // A different message would tell an attacker which addresses have an account.
    expect(await unknownEmail.text()).toBe(await wrongPassword.text());
  });

  test('registration rejects a malformed email address', async ({ api }) => {
    const { email } = newCredentials();
    const response = await api.raw.register(newCredentials({ email: email.replace('@', '-at-') }));

    await expectKnownDefect('BUG-004', () => expect(response.status()).toBe(400));
  });
});
