import type { Locator, Page } from '@playwright/test';

export class BasketPage {
  readonly items: Locator;
  readonly totalPrice: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByRole('row').filter({ has: page.getByRole('img') });
    this.totalPrice = page.locator('#price');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/basket');
  }

  item(name: string): Locator {
    return this.items.filter({ has: this.page.getByRole('img', { name, exact: true }) });
  }

  quantity(name: string): Locator {
    return this.item(name).getByRole('cell').nth(2);
  }

  // The three buttons have no accessible name (BUG-007), so position is the only stable handle.
  async decrease(name: string): Promise<void> {
    await this.item(name).getByRole('button').nth(0).click();
  }

  async increase(name: string): Promise<void> {
    await this.item(name).getByRole('button').nth(1).click();
  }

  async remove(name: string): Promise<void> {
    await this.item(name).getByRole('button').nth(2).click();
  }
}
