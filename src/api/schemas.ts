import { z } from 'zod';

/**
 * Response contracts. Parsing at the API boundary means a changed response fails with the exact
 * field that changed, instead of as an unrelated assertion three steps later.
 */
const envelope = <T extends z.ZodType>(data: T) => z.object({ status: z.literal('success'), data });

const id = z.number().int().positive();
const price = z.number().nonnegative();

export const versionSchema = z.object({ version: z.string() });

export const userSchema = envelope(
  z.object({ id, email: z.string(), role: z.literal('customer') }),
);

export const sessionSchema = z.object({
  authentication: z.object({ token: z.jwt(), bid: id, umail: z.string() }),
});

export const productSchema = z.object({
  id,
  name: z.string().min(1),
  description: z.string(),
  price,
  deluxePrice: price,
  image: z.string().min(1),
});
export const productListSchema = envelope(z.array(productSchema));

export const basketItemSchema = envelope(
  z.object({ id, ProductId: id, quantity: z.number().int() }),
);

export const basketSchema = envelope(
  z.object({
    id,
    Products: z.array(
      productSchema.extend({
        BasketItem: z.object({ id, BasketId: id, quantity: z.number().int() }),
      }),
    ),
  }),
);

export const createdSchema = envelope(z.object({ id }));

export const checkoutSchema = z.object({ orderConfirmation: z.string().min(1) });

export const orderHistorySchema = envelope(
  z.array(
    z.object({
      orderId: z.string(),
      totalPrice: z.number(),
      deliveryPrice: z.number(),
      products: z.array(
        z.object({ id, name: z.string(), quantity: z.number(), price, total: z.number() }),
      ),
    }),
  ),
);

export type Product = z.infer<typeof productSchema>;
export type Basket = z.infer<typeof basketSchema>['data'];
export type Order = z.infer<typeof orderHistorySchema>['data'][number];
