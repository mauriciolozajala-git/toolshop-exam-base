# Submission — Web Automation Final Exam

| Field | Value |
|---|---|
| Student | Mauricio Loza |
| Date | 2026-12-03 |
| Branch | `exam/loza-mauricio` |
| Pull Request | `<URL of the PR to anaelince/toolshop-exam-base>` |
| AI tool(s) used | Kiro |
| Guide prompt used | none |

---

## Exercise 1 — Test analysis and design (45%)

### 1.1 Test case design (20%)

#### TC01 — Search a product and add it to the cart

| Field | Content |
|---|---|
| Requirement | `REQ-1 Search and cart` |
| Objective | Validate that a user can find a product with the search, add a given quantity to the cart, and that the cart shows the right product, quantity, unit price, line total and cart total. This is the core buying path of the store. |
| Type | Positive |
| Preconditions | Anonymous user (no login). Empty cart: every test runs in a new browser context, so the guest cart starts empty. Product "Pliers" exists and is in stock. |
| Test data | Search term `Pliers`, product `Pliers` (exact name), quantity `2` (from `src/data/test-data.ts`). Expected unit price: **read at runtime from the product page** (`data-test="unit-price"`, $12.01 when this was written). Expected line total and cart total = unit price × 2. |
| Postconditions | A guest cart with 2 × Pliers that is discarded when the browser context closes. No cleanup needed. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open the home page `/` | Search box (`search-query`) and at least one product card are visible |
| 2 | Type `Pliers` in the search box and click **Search** | Caption shows `Searched for: Pliers` and a card with the exact name `Pliers` is visible |
| 3 | Click the product card `Pliers` | URL matches `/product/<id>`, title is `Pliers`, unit price matches `NN.NN` (value stored as expected price) |
| 4 | Set quantity to `2` and click **Add to cart** | Cart badge in the header (`cart-quantity`) shows `2` |
| 5 | Click the cart icon in the header | URL is `/checkout`; row shows product `Pliers`, quantity `2`, price `$<unit price>`, line total and cart total `$<unit price × 2>` |

#### TC02 — Authenticated user completes the checkout

| Field | Content |
|---|---|
| Requirement | `REQ-2 Checkout` |
| Objective | Validate that a logged-in customer can go from the cart through sign in, billing address and payment to the order confirmation with an invoice number. It is the flow that produces revenue. |
| Type | Positive |
| Preconditions | A registered customer with a saved address exists. It is created per test through the API (`POST /users/register`, `customer` fixture) because the shared `customer@practicesoftwaretesting.com` account was locked during the exam ("Account locked, too many failed attempts"). Empty cart. |
| Test data | Customer: unique email and password generated at runtime (not in code). Address from registration: `Main Street`, `La Paz`, `BO`, `0000`; house number `1`. Product `Pliers` × 1. Payment method `Cash on Delivery`. |
| Postconditions | One order (invoice `INV-…`) exists for the throwaway customer. The API does not let a customer delete itself, so the account and order stay; they do not affect other tests because each run uses a new customer. |

| # | Step (one action) | Expected result (exact and verifiable) |
|---|---|---|
| 1 | Open `/auth/login` and log in with the customer email and password | URL is `/account` and the user menu shows the customer first name |
| 2 | Search `Pliers`, open the product and click **Add to cart** | Product title is `Pliers` and the cart badge shows `1` |
| 3 | Open the cart and click **Proceed to checkout** | URL is `/checkout`, row shows `Pliers`, and the sign-in step shows the **Proceed to checkout** button (`proceed-2`) |
| 4 | Click **Proceed to checkout** in the sign-in step | Billing address form is pre-filled with the customer street `Main Street` |
| 5 | Fill house number `1` and click **Proceed to checkout** | Payment method selector is visible |
| 6 | Select `Cash on Delivery` and click **Check payment** | Message `Payment was successful` is shown |
| 7 | Click **Confirm** | Text `Thanks for your order! Your invoice number is INV-<number>` is visible |

<!-- Possible TC03+: search with no results ("There are no products found."), quantity update in the cart. -->

### 1.2 Initial script audit (25%)

| ID | Line(s) | Category | Problem found | Why it can make the test fail (risk) | Severity |
|---|---|---|---|---|---|
| P01 | 10 | Selector | `button.btn-secondary` is a generic Bootstrap class. It matches 2 buttons: **Filters** and **Search**. | **It already fails**: strict mode violation, `click()` refuses to choose between 2 elements. | High |
| P02 | 9 | Selector | `input.form-control` is a styling class shared by every Bootstrap input. | Any new input on the page (newsletter, filters) causes another strict mode violation or fills the wrong field. | Medium |
| P03 | 12, 16, 20 | Synchronization | Fixed waits `waitForTimeout(3000/2000/2000)`. | If the shared API answers in more than 2–3 s the next step runs too early and fails; when it is fast the test wastes 7 s. Flaky and slow at the same time. | High |
| P04 | 14 | Selector | `.card` + `.first()` clicks whatever product appears first. | For "Pliers" the search returns 4 products and the first is **Combination Pliers, Out of stock**: the test opens the wrong product and cannot add it to the cart. Order changes with sorting or new products. | High |
| P05 | 18 | Selector | `#btn-add-to-cart` depends on an internal id; Toolshop exposes `data-test="add-to-cart"` for automation. | Ids are implementation details and change with refactors; the test-id contract is stable. | Low |
| P06 | 22 | Selector | `#lblCartCount` internal id for the cart badge (Toolshop exposes `data-test="cart-quantity"`). | Same as P05: a front-end rename breaks the test with no functional change. | Low |
| P07 | 22–23 | Assertion | `expect(await ...textContent()).toBe('1')` reads the value **once** and does not retry. | If the badge updates a few ms later, or does not exist yet, the test fails (or gets `null`) even though the app works. | High |
| P08 | 23 | Coverage | Only the badge count is checked. Product name, quantity and price in the cart (REQ-1) are not validated, and checkout (REQ-2) is not covered at all. | The test passes with the wrong product or a wrong price in the cart, so real bugs go unnoticed. | High |
| P09 | 7, 10, 14 | Synchronization / Assertion | No assertion after navigating or after the search (page loaded, URL, search caption, product title). | When something breaks the error appears steps later with a misleading message, and the test cannot tell "page not loaded" from "wrong page". | Medium |
| P10 | 7 | Configuration | Absolute URL `https://practicesoftwaretesting.com/` ignores `baseURL` from `.env`. | The test cannot run against another environment (local, staging) without editing code. | Medium |
| P11 | 6–23 | Structure/Maintainability | All selectors and data (`'Pliers'`, `'1'`) are inline in the test, with no Page Objects, no `test.step()` and a generic title. | A UI change must be fixed in every test that repeats the selector; reports do not show which step failed. | Low |

**Result of running the initial script** (`npm run test:legacy`):

```text
Running 1 test using 1 worker
  x  1 [chromium] › tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart (2.3s)

  1) [chromium] › tests\legacy\initial-script.spec.ts:6:1 › User can add a product to cart
    Error: locator.click: Error: strict mode violation: locator('button.btn-secondary') resolved to 2 elements:
        1) <button type="button" data-test="filters" ...class="btn btn-secondary d-block d-md-none btn-block mb-3">…</button> aka locator('button').filter({ hasText: 'Filters' })
        2) <button type="submit" data-test="search-submit" class="btn btn-secondary">Search </button> aka locator('[data-test="search-submit"]')

    > 10 |   await page.locator('button.btn-secondary').click();

  1 failed
```

---

## Exercise 2 — Strategy and implementation (55%)

### 2.1 Solution proposal (20%)

| ID | Recommended technical solution | Playwright API / technique | Where it is applied (file:line) |
|---|---|---|---|
| P01 | Locate the search button by its test id | `testIdAttribute: 'data-test'` + `getByTestId('search-submit')` | `playwright.config.ts:26`, `src/pages/HomePage.ts:12` |
| P02 | Locate the search input by its test id | `getByTestId('search-query')` | `src/pages/HomePage.ts:8` |
| P03 | Remove every fixed wait; wait for the state that proves the step finished | Web-first assertions: `toHaveText(searchCaption)`, `toHaveURL`, `toHaveText(cartQuantity)` | `tests/cart/TC01-search-and-add-to-cart.spec.ts:21,27,36` |
| P04 | Select the product by its exact name, not by position | `getByTestId('product-name').filter({ hasText: /^\s*Pliers\s*$/ })` | `src/pages/HomePage.ts:24`, `TC01…spec.ts:26` |
| P05 | Use the add-to-cart test id | `getByTestId('add-to-cart')` | `src/pages/ProductPage.ts:20` |
| P06 | Use the cart badge test id | `getByTestId('cart-quantity')` | `src/pages/HeaderComponent.ts:12` |
| P07 | Retrying assertions instead of reading text once | `await expect(locator).toHaveText()` / `toHaveValue()` | `TC01…spec.ts:36,42-46` |
| P08 | Validate product, quantity, unit price, line total and cart total; add TC02 for the full checkout up to the invoice | `toHaveText`, `toHaveValue`; TC02 asserts `payment-success-message` and the invoice text | `TC01…spec.ts:42-46`, `tests/checkout/TC02-checkout-authenticated-user.spec.ts:50,55` |
| P09 | Assert after every navigation and every step | `toHaveURL`, `toBeVisible`, `toHaveText` inside each `test.step()` | `TC01…spec.ts:15-16,21,27,41`, `TC02…spec.ts:17,32` |
| P10 | Relative paths resolved by `baseURL` from `.env` | `page.goto('/')`, `baseURL: process.env.BASE_URL` | `src/pages/HomePage.ts:29`, `playwright.config.ts:27` |
| P11 | Page Objects with locators as getters and actions as methods (no assertions), shared fixtures, test data in one file, `test.step()` per TC step | POM + `test.extend()` fixtures + `test.step()` | `src/pages/*.ts`, `tests/fixtures.ts`, `src/data/test-data.ts` |

**Design decisions** (folder structure, Page Objects, fixtures, data and credential handling):

- **Structure:** `src/pages/` holds one Page Object per screen (`HomePage`, `ProductPage`, `LoginPage`, `CheckoutPage`) plus `HeaderComponent` for the navbar shared by all pages. `src/data/test-data.ts` holds the test data. `tests/fixtures.ts` builds the Page Objects and the customer. Specs stay in the paths required by the exam.
- **Page Objects without assertions:** they only expose locators and actions, so the specs show what is verified and a UI change is fixed in one place.
- **Locators:** `getByTestId` with `testIdAttribute: 'data-test'` because Toolshop publishes a test-id contract. The only exception is the order confirmation, which has no `data-test`; it uses `getByText` with a regex for the invoice number.
- **Expected price is not hardcoded:** TC01 reads the unit price on the product page and compares it with the cart (unit, line total, cart total = unit × quantity).
- **Credentials and isolation:** the shared `customer@` account was locked during the exam (checked with `POST /users/login`), and with `fullyParallel` the whole class shares its cart. The `customer` fixture registers a unique customer through the API (`POST /users/register`) with a password generated at runtime. No credentials are written in code and tests do not share state. `API_URL` comes from `.env`.
- **Timeouts** (`playwright.config.ts`): `timeout: 60 s` and `expect.timeout: 20 s`. The public API is shared by the whole class and in one run the cart call took more than 10 s. These are upper limits for condition-based waits; no fixed wait was added.

### 2.2 Functional implementation (35%)

| TC | Spec file | Status |
|---|---|---|
| TC01 | `tests/cart/TC01-search-and-add-to-cart.spec.ts` | passes |
| TC02 | `tests/checkout/TC02-checkout-authenticated-user.spec.ts` | passes |

**Implementation checklist** (mark with `x`):

- [x] No `waitForTimeout` in my code
- [x] `getByTestId` / `getByRole` / `getByLabel` / `getByPlaceholder` locators (CSS only when justified with a comment)
- [x] Web-first assertions (`await expect(locator)...`) — no `expect(await ...textContent())`
- [x] TC01 validates **product, quantity and price** in the cart
- [x] TC02 reaches the **order confirmation** and validates it
- [x] After every navigation I assert that the page loaded
- [x] Credentials read from `.env` / `process.env`, not written in code
- [x] Tests are independent (each one can run on its own)
- [x] `npm run typecheck` with no errors

**Execution evidence** (`npx playwright test tests/cart tests/checkout`):

```text
Running 2 tests using 2 workers

  ok 2 [chromium] › tests\cart\TC01-search-and-add-to-cart.spec.ts:10:3 › Cart › TC01 - user can search a product and add it to the cart (6.1s)
  ok 1 [chromium] › tests\checkout\TC02-checkout-authenticated-user.spec.ts:12:3 › Checkout › TC02 - authenticated user can complete the checkout (12.1s)

  2 passed (12.9s)

To open last HTML report run:

  npx playwright show-report
```

HTML report: screenshot in `evidence/report.png` — [x] included

### AI usage — manual adjustments

| # | What the AI suggested | What was wrong / why it did not work | What you adjusted manually |
|---|---|---|---|
| 1 | Click the first search result for "Pliers" | The search returns 4 products and the first one is "Combination Pliers" (out of stock) | Filter the product cards by the exact name |
| 2 | Log in with `customer@practicesoftwaretesting.com` from `.env` | The shared account was locked during the exam ("too many failed attempts") | `customer` fixture that registers a unique customer through the API |
| 3 | Hardcode the expected price `$12.01` | Prices are data and can change | Read the unit price from the product page and compute the totals |
| 4 | Default 5 s assertion timeout | The shared API took more than 10 s in one run and both tests failed | Raised `expect.timeout` to 20 s and the test timeout to 60 s |

---

## Theory section (complementary)

**T1. Auto-waiting.** Which checks (*actionability checks*) does Playwright run before executing
a `click()`? Why does that make `waitForTimeout()` unnecessary?

> Answer: antes del clic, Playwright verifica que el elemento esté en el DOM, visible estable habilitado y que reciba eventos,  reintenta hasta el timeout y no hace falta esperar un tiempo fijo.

**T2. Web-first assertions.** What is the difference between
`expect(await locator.textContent()).toBe('1')` and `await expect(locator).toHaveText('1')`?
Which one reduces flakiness, and why?

> Answer: textContent() lee el valor una vez si reintentar, toHaveText reintenta hasta que el texto coincide, y eso reduce el flakiness.

**T3. Locators.** Rank from most to least recommended and justify:
`locator('.card').first()` · `getByRole('button', { name: 'Add to cart' })` ·
`getByTestId('add-to-cart')` · `locator('//div[3]/button')`.
When is it acceptable to use CSS or XPath?

> Answer: el orden es testId (contrato), luego el role (accesible), después .card.first() (depende de la posición) y al final el XPath posicional. CSS o XPath solo cuando no hay testId, role ni texto y con un comentario que lo justifique.

**T4. Strict mode.** What is a *strict mode violation* in Playwright? Explain why it happens when
running the initial script and how you fixed it.

> Answer: pasa cuando un locator encuentra más de un elemento, rn el script button.btn-secondary encontraba filters y search y lo arreglé con getByTestId('search-submit').

**T5. Network vs. UI synchronization.** When would you use `page.waitForResponse()` and when a
UI assertion (`toBeVisible`, `toHaveURL`, `toHaveCount`)? Give an example in Toolshop.

> Answer: waitForResponse cuando no hay un cambio visible o se neceista datos de la API, una aserción de UI cuando la pantalla muestra el resultado, por ejemplo el badge en 2 o el mensaje payment was successful

**T6. Page Object Model.** What should a Page Object contain and what should it not contain (for
example, assertions)? What concrete benefit does it give if the cart UI changes?

> Answer: un Page Object tiene locators y acciones sin aserciones. Si cambia la UI del carrito, se corrige en CheckoutPage y no en cada test.

**T7. Fixtures.** What advantage do Playwright *fixtures* have over `beforeEach`/`afterEach`?
Describe a fixture with *setup* and *teardown* that would be useful for these tests (for example,
for the cart).

> Answer: los fixtures se crean solo cuando un test los usa y se reutilizan y se combinan, y manejan setup y teardown alrededor de use() por ejemplo customer registra un usuario, un fixture de carrito podría crearlo por API y vaciarlo al terminar.

**T8. Independence and test data.** Everyone uses the same `customer@…` account and tests run in
parallel (`fullyParallel: true`). What risk does this create for the cart and the checkout? Why
should the expected price and the credentials not be *hardcoded* in the test, and where would you
get the expected price from deterministically?

> Answer: con una cuenta compartida, los carritos y pedidos de distintos tests se mezclan y la cuenta se bloquea. El precio esperado se saca de la página del producto o de GET /products/{id} y no se escribe fijo.

**T9. API for setup.** How would you use the Toolshop API (Swagger) to make TC02 faster and more
stable? Which part of the flow must still be validated through the UI?

> Answer: crear el usuario y llenar el carrito por API, y validar por UI el checkout el pago y la confirmación.

**T10. Responsible AI usage.** Name two risks of accepting AI-generated automation code without
review, and how you detected or mitigated them in this exam.

> Answer: la IA puede inventar selectores y suponer datos que no existen, Lo solucione explorando el sitio real, corriendo los tests y repitiéndolos.

---

## Final comments (optional)

- The `customer` fixture cannot clean up the registered user (the API only allows admins to delete users). With more time I would add an admin cleanup or reuse a pool of users.
- With more time: TC03 (search with no results) and TC04 (change quantity in the cart), and an API setup that fills the cart before TC02.
