import type { Locator, Page } from '@playwright/test';

/** Top navigation bar shared by every page. */
export class HeaderComponent {
  constructor(private readonly page: Page) {}

  get cartLink(): Locator {
    return this.page.getByTestId('nav-cart');
  }

  get cartQuantity(): Locator {
    return this.page.getByTestId('cart-quantity');
  }

  get userMenu(): Locator {
    return this.page.getByTestId('nav-menu');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
