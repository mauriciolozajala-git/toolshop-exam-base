import type { Locator, Page } from '@playwright/test';

/** Home page with the product search and the product grid. */
export class HomePage {
  constructor(private readonly page: Page) {}

  get searchInput(): Locator {
    return this.page.getByTestId('search-query');
  }

  get searchButton(): Locator {
    return this.page.getByTestId('search-submit');
  }

  get searchCaption(): Locator {
    return this.page.getByTestId('search-caption');
  }

  get productNames(): Locator {
    return this.page.getByTestId('product-name');
  }

  /** Product card title with an exact name ("Pliers" also matches "Combination Pliers" otherwise). */
  productName(name: string): Locator {
    return this.productNames.filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async openProduct(name: string): Promise<void> {
    await this.productName(name).click();
  }
}
