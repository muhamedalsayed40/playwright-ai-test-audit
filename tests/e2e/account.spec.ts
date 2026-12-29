import { newCredentials } from '../../src/data/factories.js';
import { expect, test } from '../../src/fixtures/test.js';

test.describe('Customer account', () => {
  test('a visitor can register and then sign in', { tag: '@smoke' }, async ({ app }) => {
    const credentials = newCredentials();

    await app.registration.goto();
    await app.registration.fill({ ...credentials, repeatPassword: credentials.password });
    await app.registration.submit.click();
    await expect(app.page).toHaveURL(/#\/login$/);

    await app.login.login(credentials);
    await expect(app.page).toHaveURL(/#\/search$/);
    await app.header.openAccountMenu();
    await expect(app.header.accountMenuItem('Go to user profile')).toContainText(credentials.email);
  });

  test('registration is blocked while the passwords differ', async ({ app }) => {
    const credentials = newCredentials();

    await app.registration.goto();
    await app.registration.fill({ ...credentials, repeatPassword: 'Different-Passw0rd' });
    await expect(app.registration.submit).toBeDisabled();

    // Correcting only that field must unblock the form, which proves it was the cause.
    await app.registration.repeatPassword.fill(credentials.password);
    await expect(app.registration.submit).toBeEnabled();
  });

  test('a wrong password shows an error and does not sign in', async ({ app, customer }) => {
    await app.login.goto();
    await app.login.login({ ...customer.credentials, password: 'wrong' });

    await expect(app.login.error).toHaveText('Invalid email or password.');
    await app.header.openAccountMenu();
    await expect(app.header.accountMenuItem('Go to login page')).toBeVisible();
  });

  test('signing out ends the session', async ({ app, customer }) => {
    await app.login.goto();
    await app.login.login(customer.credentials);
    await expect(app.page).toHaveURL(/#\/search$/);

    await app.header.openAccountMenu();
    await app.header.accountMenuItem('Logout').click();
    // A reload proves the stored session is gone, and not only the state in memory.
    await app.page.reload();

    await app.header.openAccountMenu();
    await expect(app.header.accountMenuItem('Go to login page')).toBeVisible();
  });
});
