import type { Locator, Page } from '@playwright/test';
import type { Credentials } from '../data/factories.js';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByRole('textbox', { name: 'Text field for the login email' });
    this.password = page.getByRole('textbox', { name: 'Text field for the login password' });
    this.submit = page.getByRole('button', { name: 'Login', exact: true });
    this.error = page.getByRole('main').getByRole('alert');
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/login');
  }

  async login({ email, password }: Credentials): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
