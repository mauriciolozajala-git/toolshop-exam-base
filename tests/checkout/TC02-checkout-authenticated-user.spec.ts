import { test, expect } from '../fixtures';
import { cartProduct, checkoutData } from '../../src/data/test-data';

// Requirement 2 — Checkout.
// AI-ADJUSTMENT: the AI draft logged in with the shared customer@practicesoftwaretesting.com
// account, which was locked during the exam ("Account locked, too many failed attempts"). I replaced
// it with a `customer` fixture that registers a unique user through the API, so no credentials are
// in the code and parallel runs do not share a cart. I also added the required house number field
// and an assertion on "Payment was successful" before clicking Confirm.

test.describe('Checkout', () => {
  test('TC02 - authenticated user can complete the checkout', async ({ page, customer, loginPage, homePage, productPage, header, checkoutPage }) => {
    await test.step('Precondition: user is authenticated', async () => {
      await loginPage.goto();
      await expect(loginPage.emailInput).toBeVisible();
      await loginPage.login(customer.email, customer.password);
      await expect(page).toHaveURL(/\/account$/);
      await expect(header.userMenu).toContainText(customer.firstName);
    });

    await test.step('Add a product to the cart', async () => {
      await homePage.goto();
      await homePage.search(cartProduct.searchTerm);
      await homePage.openProduct(cartProduct.name);
      await expect(productPage.name).toHaveText(cartProduct.name);
      await productPage.addToCart();
      await expect(header.cartQuantity).toHaveText('1');
    });

    await test.step('Cart: proceed to checkout', async () => {
      await header.openCart();
      await expect(page).toHaveURL(/\/checkout$/);
      await expect(checkoutPage.productTitle).toHaveText(cartProduct.name);
      await checkoutPage.proceedFromCart();
      await expect(checkoutPage.proceedFromSignInButton).toBeVisible();
    });

    await test.step('Sign in step: continue as the authenticated user', async () => {
      await checkoutPage.proceedFromSignIn();
      await expect(checkoutPage.streetInput).toHaveValue(customer.address.street);
    });

    await test.step('Billing address: complete the house number', async () => {
      await checkoutPage.completeAddress(checkoutData.houseNumber);
      await expect(checkoutPage.paymentMethodSelect).toBeVisible();
    });

    await test.step(`Payment: pay with "${checkoutData.paymentMethod}"`, async () => {
      await checkoutPage.choosePaymentMethod(checkoutData.paymentMethod);
      await expect(checkoutPage.paymentSuccessMessage).toHaveText('Payment was successful');
    });

    await test.step('Confirm the order', async () => {
      await checkoutPage.confirmOrder();
      await expect(checkoutPage.orderConfirmation).toBeVisible();
    });
  });
});
