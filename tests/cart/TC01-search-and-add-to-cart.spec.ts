import { test, expect } from '../fixtures';
import { cartProduct, money } from '../../src/data/test-data';

// Requirement 1 — Search and cart.
// AI-ADJUSTMENT: the AI draft clicked the first "Pliers" result, but the search returns 4 products
// (Combination Pliers, Long Nose Pliers…), so I filtered by the exact product name. It also
// hardcoded the price ($12.01); I replaced it with the unit price read from the product page.

test.describe('Cart', () => {
  test('TC01 - user can search a product and add it to the cart', async ({ page, homePage, productPage, header, checkoutPage }) => {
    let unitPrice = 0;

    await test.step('Precondition: home page is loaded', async () => {
      await homePage.goto();
      await expect(homePage.searchInput).toBeVisible();
      await expect(homePage.productNames.first()).toBeVisible();
    });

    await test.step(`Search for "${cartProduct.searchTerm}"`, async () => {
      await homePage.search(cartProduct.searchTerm);
      await expect(homePage.searchCaption).toHaveText(`Searched for: ${cartProduct.searchTerm}`);
      await expect(homePage.productName(cartProduct.name)).toBeVisible();
    });

    await test.step('Open the product detail', async () => {
      await homePage.openProduct(cartProduct.name);
      await expect(page).toHaveURL(/\/product\/\w+/);
      await expect(productPage.name).toHaveText(cartProduct.name);
      await expect(productPage.unitPrice).toHaveText(/^\d+\.\d{2}$/);
      unitPrice = await productPage.readUnitPrice();
    });

    await test.step(`Add ${cartProduct.quantity} units to the cart`, async () => {
      await productPage.setQuantity(cartProduct.quantity);
      await productPage.addToCart();
      await expect(header.cartQuantity).toHaveText(String(cartProduct.quantity));
    });

    await test.step('Open the cart and validate product, quantity and price', async () => {
      await header.openCart();
      await expect(page).toHaveURL(/\/checkout$/);
      await expect(checkoutPage.productTitle).toHaveText(cartProduct.name);
      await expect(checkoutPage.productQuantity).toHaveValue(String(cartProduct.quantity));
      await expect(checkoutPage.productPrice).toHaveText(money(unitPrice));
      await expect(checkoutPage.linePrice).toHaveText(money(unitPrice * cartProduct.quantity));
      await expect(checkoutPage.cartTotal).toHaveText(money(unitPrice * cartProduct.quantity));
    });
  });
});
