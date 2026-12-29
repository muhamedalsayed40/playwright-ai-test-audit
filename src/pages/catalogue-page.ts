import type { Locator, Page } from '@playwright/test';

export class CataloguePage {
  readonly products: Locator;
  readonly emptyState: Locator;

  constructor(private readonly page: Page) {
    this.products = page.getByRole('article');
    this.emptyState = page.getByText('No results found', { exact: true });
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/search');
  }

  product(name: string): Locator {
    return this.products.filter({ has: this.page.getByRole('img', { name, exact: true }) });
  }

  async addToBasket(name: string): Promise<void> {
    await this.product(name).getByRole('button', { name: 'Add to Basket' }).click();
  }

  addedMessage(name: string): Locator {
    // The shop also mirrors the message into a hidden live region, so look only at the visible one.
    return this.page
      .locator('mat-snack-bar-container')
      .getByText(`Placed ${name} into basket.`)
      .first();
  }
}
