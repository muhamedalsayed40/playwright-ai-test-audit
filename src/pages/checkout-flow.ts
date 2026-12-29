import type { Locator, Page } from '@playwright/test';

/** The checkout steps after the basket: address, delivery, payment, review and confirmation. */
export class CheckoutFlow {
  readonly placeOrderButton: Locator;
  readonly confirmation: Locator;

  constructor(private readonly page: Page) {
    this.placeOrderButton = page.getByRole('button', { name: 'Complete your purchase' });
    this.confirmation = page.getByRole('heading', { name: 'Thank you for your purchase!' });
  }

  async chooseAddress(fullName: string): Promise<void> {
    await this.choose(fullName);
    await this.page.getByRole('button', { name: 'Continue' }).click();
  }

  async chooseDelivery(name: string): Promise<void> {
    await this.choose(name);
    await this.page.getByRole('button', { name: 'Proceed to delivery method selection' }).click();
  }

  async chooseCard(lastFourDigits: string): Promise<void> {
    await this.choose(lastFourDigits);
    await this.page.getByRole('button', { name: 'Proceed to review' }).click();
  }

  summaryLine(label: 'Items' | 'Delivery' | 'Total Price'): Locator {
    return this.page.getByRole('row', { name: new RegExp(`^${label} [\\d.]+¤$`) });
  }

  private async choose(rowText: string): Promise<void> {
    await this.page.getByRole('row').filter({ hasText: rowText }).getByRole('radio').check();
  }
}
