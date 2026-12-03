import { randomUUID } from 'crypto';

/** Product used by TC01 and TC02. The expected price is read from the product page at runtime. */
export const cartProduct = {
  searchTerm: 'Pliers',
  name: 'Pliers',
  quantity: 2,
} as const;

export const checkoutData = {
  houseNumber: '1',
  paymentMethod: 'Cash on Delivery',
} as const;

export interface Customer {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  address: { street: string; city: string; state: string; country: string; postal_code: string };
}

/** Unique customer per test, so parallel runs never share a cart, an order or a locked account. */
export function buildCustomer(): Customer {
  const id = randomUUID().slice(0, 8);
  return {
    firstName: 'Exam',
    lastName: `Customer${id}`,
    email: `exam.customer.${id}@example.com`,
    // Generated at runtime: Toolshop requires upper, lower, digit and symbol.
    password: `Ex${id}!9aQ`,
    address: { street: 'Main Street', city: 'La Paz', state: 'La Paz', country: 'BO', postal_code: '0000' },
  };
}

/** Formats a number the way the cart shows prices: $12.01 */
export const money = (value: number): string => `$${value.toFixed(2)}`;
