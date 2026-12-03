import { test as base } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { ProductPage } from '../src/pages/ProductPage';
import { HeaderComponent } from '../src/pages/HeaderComponent';
import { LoginPage } from '../src/pages/LoginPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { buildCustomer, type Customer } from '../src/data/test-data';

interface ExamFixtures {
  homePage: HomePage;
  productPage: ProductPage;
  header: HeaderComponent;
  loginPage: LoginPage;
  checkoutPage: CheckoutPage;
  customer: Customer;
}

export const test = base.extend<ExamFixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  header: async ({ page }, use) => use(new HeaderComponent(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  /**
   * Setup: registers a unique customer through the Toolshop API (POST /users/register).
   * The shared customer@ account gets locked when many people use it at once.
   * Teardown: the API only lets admins delete users, so the throwaway account is left as is.
   */
  customer: async ({ request }, use) => {
    const apiUrl = process.env.API_URL ?? 'https://api.practicesoftwaretesting.com';
    const customer = buildCustomer();
    const response = await request.post(`${apiUrl}/users/register`, {
      data: {
        first_name: customer.firstName,
        last_name: customer.lastName,
        dob: '1995-05-10',
        phone: '70000000',
        email: customer.email,
        password: customer.password,
        address: customer.address,
      },
    });
    if (response.status() !== 201) {
      throw new Error(`Customer registration failed: ${response.status()} ${await response.text()}`);
    }
    await use(customer);
  },
});

export { expect } from '@playwright/test';
