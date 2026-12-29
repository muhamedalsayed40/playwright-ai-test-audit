import type { Page } from '@playwright/test';
import { BasketPage } from './basket-page.js';
import { CataloguePage } from './catalogue-page.js';
import { CheckoutFlow } from './checkout-flow.js';
import { Header } from './header.js';
import { LoginPage } from './login-page.js';
import { RegistrationPage } from './registration-page.js';

/** One entry point to the page objects, so a test asks for the shop and not for six pages. */
export class ShopApp {
  readonly header: Header;
  readonly login: LoginPage;
  readonly registration: RegistrationPage;
  readonly catalogue: CataloguePage;
  readonly basket: BasketPage;
  readonly checkout: CheckoutFlow;

  constructor(readonly page: Page) {
    this.header = new Header(page);
    this.login = new LoginPage(page);
    this.registration = new RegistrationPage(page);
    this.catalogue = new CataloguePage(page);
    this.basket = new BasketPage(page);
    this.checkout = new CheckoutFlow(page);
  }
}
