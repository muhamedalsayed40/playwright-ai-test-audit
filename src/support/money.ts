/** Works in whole cents, so an expected total never inherits the shop's rounding errors. */
export const total = (...amounts: number[]): number =>
  amounts.reduce((cents, amount) => cents + Math.round(amount * 100), 0) / 100;

export const formatPrice = (amount: number): string => `${amount.toFixed(2)}¤`;
