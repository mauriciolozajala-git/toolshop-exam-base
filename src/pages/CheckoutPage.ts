import type { Locator, Page } from '@playwright/test';

/** Cart and checkout wizard (/checkout): cart → sign in → billing address → payment. */
export class CheckoutPage {
  constructor(private readonly page: Page) {}

  // Step 1 — cart
  get productTitle(): Locator {
    return this.page.getByTestId('product-title');
  }

  get productQuantity(): Locator {
    return this.page.getByTestId('product-quantity');
  }

  get productPrice(): Locator {
    return this.page.getByTestId('product-price');
  }

  get linePrice(): Locator {
    return this.page.getByTestId('line-price');
  }

  get cartTotal(): Locator {
    return this.page.getByTestId('cart-total');
  }

  get proceedFromCartButton(): Locator {
    return this.page.getByTestId('proceed-1');
  }

  // Step 2 — sign in (already authenticated)
  get proceedFromSignInButton(): Locator {
    return this.page.getByTestId('proceed-2');
  }

  // Step 3 — billing address
  get streetInput(): Locator {
    return this.page.getByTestId('street');
  }

  get houseNumberInput(): Locator {
    return this.page.getByTestId('house_number');
  }

  get proceedFromAddressButton(): Locator {
    return this.page.getByTestId('proceed-3');
  }

  // Step 4 — payment
  get paymentMethodSelect(): Locator {
    return this.page.getByTestId('payment-method');
  }

  /** Same button: "Check payment" first, then "Confirm". */
  get finishButton(): Locator {
    return this.page.getByTestId('finish');
  }

  get paymentSuccessMessage(): Locator {
    return this.page.getByTestId('payment-success-message');
  }

  /** The confirmation has no data-test attribute, so it is located by its visible text. */
  get orderConfirmation(): Locator {
    return this.page.getByText(/Thanks for your order! Your invoice number is INV-\d+/);
  }

  async proceedFromCart(): Promise<void> {
    await this.proceedFromCartButton.click();
  }

  async proceedFromSignIn(): Promise<void> {
    await this.proceedFromSignInButton.click();
  }

  async completeAddress(houseNumber: string): Promise<void> {
    await this.houseNumberInput.fill(houseNumber);
    await this.proceedFromAddressButton.click();
  }

  async choosePaymentMethod(label: string): Promise<void> {
    await this.paymentMethodSelect.selectOption({ label });
    await this.finishButton.click();
  }

  async confirmOrder(): Promise<void> {
    await this.finishButton.click();
  }
}
