import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { z } from 'zod';
import type { Address, Card, Credentials } from '../data/factories.js';
import {
  basketItemSchema,
  basketSchema,
  checkoutSchema,
  createdSchema,
  orderHistorySchema,
  productListSchema,
  sessionSchema,
  userSchema,
  versionSchema,
  type Basket,
  type Order,
  type Product,
} from './schemas.js';

export interface OrderDetails {
  addressId: number;
  paymentId: number;
  deliveryMethodId: number;
}

/**
 * Typed client for the shop's REST API.
 *
 * `raw` returns untouched responses, for tests about status codes and rejected input. Every other
 * method requires success and returns validated data, for arranging state and for happy paths.
 */
export class ShopApi {
  readonly raw: RawShopApi;

  constructor(request: APIRequestContext) {
    this.raw = new RawShopApi(request);
  }

  async version(): Promise<string> {
    return (await parse(await this.raw.version(), versionSchema)).version;
  }

  async register(credentials: Credentials) {
    return (await parse(await this.raw.register(credentials), userSchema)).data;
  }

  async login(credentials: Credentials) {
    const { authentication } = await parse(await this.raw.login(credentials), sessionSchema);
    return { token: authentication.token, basketId: authentication.bid };
  }

  async searchProducts(term: string): Promise<Product[]> {
    return (await parse(await this.raw.searchProducts(term), productListSchema)).data;
  }

  /** Looks a product up by its exact name, so tests don't depend on ids or prices from the seed. */
  async product(name: string): Promise<Product> {
    const match = (await this.searchProducts('')).find((product) => product.name === name);
    if (!match) throw new Error(`The catalogue has no product named "${name}"`);
    return match;
  }

  async addToBasket(basketId: number, productId: number, quantity: number) {
    const response = await this.raw.addToBasket(basketId, productId, quantity);
    return (await parse(response, basketItemSchema)).data;
  }

  async basket(basketId: number): Promise<Basket> {
    return (await parse(await this.raw.basket(basketId), basketSchema)).data;
  }

  async addAddress(address: Address): Promise<number> {
    return (await parse(await this.raw.addAddress(address), createdSchema)).data.id;
  }

  async addCard(card: Card): Promise<number> {
    return (await parse(await this.raw.addCard(card), createdSchema)).data.id;
  }

  async checkout(basketId: number, details: OrderDetails): Promise<string> {
    const response = await this.raw.checkout(basketId, details);
    return (await parse(response, checkoutSchema)).orderConfirmation;
  }

  async orders(): Promise<Order[]> {
    return (await parse(await this.raw.orders(), orderHistorySchema)).data;
  }
}

class RawShopApi {
  constructor(private readonly request: APIRequestContext) {}

  version = () => this.request.get('/rest/admin/application-version');

  register = ({ email, password }: Credentials) =>
    this.request.post('/api/Users', { data: { email, password, passwordRepeat: password } });

  login = (credentials: Credentials) =>
    this.request.post('/rest/user/login', { data: credentials });

  searchProducts = (term: string) =>
    this.request.get('/rest/products/search', { params: { q: term } });

  basket = (basketId: number) => this.request.get(`/rest/basket/${basketId}`);

  addToBasket = (basketId: number, productId: number, quantity: number) =>
    this.request.post('/api/BasketItems', {
      // The API expects the basket id as a string, exactly as the web client sends it.
      data: { BasketId: String(basketId), ProductId: productId, quantity },
    });

  updateBasketItem = (itemId: number, quantity: number) =>
    this.request.put(`/api/BasketItems/${itemId}`, { data: { quantity } });

  removeBasketItem = (itemId: number) => this.request.delete(`/api/BasketItems/${itemId}`);

  addAddress = (address: Address) => this.request.post('/api/Addresss', { data: address });

  addCard = (card: Card) => this.request.post('/api/Cards', { data: card });

  checkout = (basketId: number, details: OrderDetails) =>
    this.request.post(`/rest/basket/${basketId}/checkout`, {
      data: {
        orderDetails: {
          addressId: String(details.addressId),
          paymentId: String(details.paymentId),
          deliveryMethodId: String(details.deliveryMethodId),
        },
      },
    });

  orders = () => this.request.get('/rest/order-history');
}

async function parse<T extends z.ZodType>(response: APIResponse, schema: T): Promise<z.infer<T>> {
  await expect(response, `${response.url()} should succeed`).toBeOK();
  const result = schema.safeParse(await response.json());
  if (!result.success) {
    throw new Error(`${response.url()} broke its contract:\n${result.error.message}`);
  }
  return result.data;
}
