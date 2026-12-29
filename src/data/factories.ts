import { randomUUID } from 'node:crypto';

export interface Credentials {
  email: string;
  password: string;
}

export interface Address {
  country: string;
  fullName: string;
  mobileNum: number;
  zipCode: string;
  streetAddress: string;
  city: string;
  state: string;
}

export interface Card {
  fullName: string;
  cardNum: number;
  expMonth: string;
  expYear: string;
}

/** Unique on every call, so tests can run in parallel and be repeated on a used database. */
export const newCredentials = (overrides: Partial<Credentials> = {}): Credentials => ({
  email: `qa-${randomUUID()}@example.test`,
  password: 'Valid-Passw0rd',
  ...overrides,
});

export const newAddress = (overrides: Partial<Address> = {}): Address => ({
  country: 'Austria',
  fullName: 'Alex Muster',
  mobileNum: 1234567890,
  zipCode: '1010',
  streetAddress: 'Teststrasse 1',
  city: 'Vienna',
  state: 'Vienna',
  ...overrides,
});

export const newCard = (overrides: Partial<Card> = {}): Card => ({
  fullName: 'Alex Muster',
  // The public Visa test number.
  cardNum: 4111111111111111,
  expMonth: '12',
  expYear: '2090',
  ...overrides,
});
