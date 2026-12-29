import type { Locator, Page } from '@playwright/test';

export interface RegistrationForm {
  email: string;
  password: string;
  repeatPassword: string;
}

export class RegistrationPage {
  readonly repeatPassword: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.repeatPassword = page.getByRole('textbox', { name: 'Field to confirm the password' });
    this.submit = page.getByRole('button', { name: 'Button to complete the registration' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/register');
  }

  async fill({ email, password, repeatPassword }: RegistrationForm): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Email address field' }).fill(email);
    await this.page.getByRole('textbox', { name: 'Field for the password' }).fill(password);
    await this.repeatPassword.fill(repeatPassword);
    await this.page.getByRole('combobox', { name: 'security question' }).click();
    await this.page.getByRole('option', { name: 'Your eldest siblings middle name?' }).click();
    await this.page
      .getByRole('textbox', { name: 'Field for the answer to the security question' })
      .fill('Sam');
  }
}
