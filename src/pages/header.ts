import type { Locator, Page } from '@playwright/test';

export class Header {
  readonly basketButton: Locator;
  private readonly accountMenu: Locator;

  constructor(private readonly page: Page) {
    this.basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    this.accountMenu = page.getByRole('button', { name: 'Show/hide account menu' });
  }

  async search(term: string): Promise<void> {
    await this.page.getByRole('button', { name: 'Open search' }).click();
    const input = this.page.locator('app-mat-search-bar').getByRole('textbox');
    await input.fill(term);
    await input.press('Enter');
  }

  async openAccountMenu(): Promise<void> {
    await this.accountMenu.click();
  }

  accountMenuItem(name: string): Locator {
    return this.page.getByRole('menuitem', { name });
  }
}
