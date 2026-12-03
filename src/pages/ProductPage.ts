import type { Locator, Page } from '@playwright/test';

/** Product detail page (/product/:id). */
export class ProductPage {
  constructor(private readonly page: Page) {}

  get name(): Locator {
    return this.page.getByTestId('product-name');
  }

  get unitPrice(): Locator {
    return this.page.getByTestId('unit-price');
  }

  get quantityInput(): Locator {
    return this.page.getByTestId('quantity');
  }

  get addToCartButton(): Locator {
    return this.page.getByTestId('add-to-cart');
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  /** Reads the displayed unit price. Call it after asserting the price is rendered. */
  async readUnitPrice(): Promise<number> {
    return Number((await this.unitPrice.innerText()).trim());
  }
}
