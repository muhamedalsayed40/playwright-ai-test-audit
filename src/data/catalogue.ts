/** Seeded products the tests rely on, named for the property that makes them useful. */
export const products = {
  /** Has a purchase limit of five per customer. */
  limited: 'Apple Juice (1000ml)',
  unlimited: 'Banana Juice (1000ml)',
  /** 3 x 2.49 is 7.470000000000001 in floating-point arithmetic. */
  roundingSensitive: 'Melon Juice (1000ml)',
} as const;

export const purchaseLimit = 5;

export const delivery = {
  oneDay: { id: 1, name: 'One Day Delivery', price: 0.99 },
  standard: { id: 3, name: 'Standard Delivery', price: 0 },
} as const;
