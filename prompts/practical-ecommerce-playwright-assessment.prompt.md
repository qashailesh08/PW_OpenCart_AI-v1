# Practical E-Commerce Automation Assessment — Implementation Prompt

## Objective

Build a maintainable end-to-end automation solution for the practical assessment below using **Playwright Test and TypeScript**. Work within the existing repository: inspect its configuration, fixtures, page objects, utilities, routes, schemas, tests, and scripts before changing anything. Reuse compatible project conventions and avoid duplicating or breaking existing functionality.

Deliver executable, independent tests and the supporting framework code—not just a test plan. Use Page Object Model for UI interactions, Playwright's `APIRequestContext` / `request` fixture for API tests, strong assertions, accessible locators, and condition-based synchronization. Avoid hard-coded waits.

## Applications and API clarification

- **UI application:** Sauce Labs Swag Labs at `https://www.saucedemo.com/`
- **API application for Tasks 5–7:** DummyJSON at `https://dummyjson.com/`
- The assessment overview mentions FakeStoreAPI, but its detailed authentication, products, and carts tasks explicitly name DummyJSON. Treat **DummyJSON as the API under test for Tasks 5–7**. Do not silently mix FakeStoreAPI routes or response contracts into these tests. If the repository already has FakeStoreAPI tests or routes, preserve them and add separately named/configured DummyJSON routes.
- Make application URLs configurable with environment variables (for example, `SAUCEDEMO_BASE_URL` and `DUMMYJSON_BASE_URL`). Never put credentials or tokens in source control, test names, logs, or reports. Read credentials from environment configuration; add only safe placeholder names to `.env.example` if needed. Never read or overwrite a developer's real `.env`.

## Important behavior and integration constraints

1. Explore the live application and authoritative API documentation before asserting behavior. Do not invent controls, routes, fields, products, error text, or persistence guarantees.
2. SauceDemo is a deliberately small demo storefront. Implement only the behavior it actually exposes. In particular, verify whether product search, category/price filters, password visibility, quantity editing, and order history exist before testing them. For unsupported features, record them as **not supported / not applicable** in the implementation summary; do not fabricate UI, silently skip assertions, or mark unsupported requirements as passed.
3. SauceDemo and DummyJSON are separate systems with unrelated product catalogs and cart state. DummyJSON cart mutations are simulated and are not a persistent cart for SauceDemo. Do not claim that a DummyJSON cart created by API appears in the live SauceDemo UI, or compare unrelated products by guessed IDs/names.
4. For a genuine API-to-UI shared-state integration, use a clearly isolated, deterministic test-owned mock/custom backend only if needed. Keep this integration scenario separate from live SauceDemo/DummyJSON contract tests, explain the adapter and its limitations, and never represent mock behavior as behavior of either public application. If a valid shared-data mapping cannot be established, document the challenge as blocked by the application boundary and provide the independent API and UI coverage.
5. Public demo services may be rate-limited or change. Keep tests deterministic, avoid depending on test execution order or mutable shared remote state, and clearly distinguish an API contract assertion from a persistence guarantee.

## Framework and implementation standards

- Follow the repository's existing Playwright configuration, TypeScript strictness, fixtures, naming conventions, reporting, and test commands. Extend rather than replace existing project structure.
- Place UI Page Objects under the established page-object folder and UI specs under the established UI test folder. Place API specs, route constants, and schemas in the established API folders.
- Use one focused test per independent scenario where practical. Tests must pass individually and in parallel-safe configuration; do not rely on another test to create state.
- Keep locators and UI actions in Page Objects; keep scenario setup and expectations in specs. Create reusable helpers for product sorting and order-total validation.
- Use environment variables for URLs and credentials. If required environment values are absent, provide a clear setup error or documented configuration requirement—not a success-shaped fallback.
- Use stable locators (roles, labels, and test IDs where available), meaningful assertion messages, and explicit response status/body validation.
- Use cents or another decimal-safe method for money calculations; do not compare currency totals using fragile floating-point equality.
- Do not add dependencies unless the existing project lacks a necessary capability. Do not refactor unrelated files or fix unrelated existing failures.
- At completion, run the smallest relevant lint/type-check/test commands available, report commands and outcomes, and list any unsupported or blocked assessment requirements.

## Task 1 — UI authentication and session management

Create SauceDemo UI coverage for:

- Valid login: use configured credentials, verify successful authentication and navigation to the products inventory page.
- Invalid login: verify authentication is rejected and validate the actual error message.
- Blank username and blank password cases: cover each independently and assert the application's actual validation result.
- Password visibility: test only if the login page actually offers this control.
- Logout: authenticate, log out, and verify the logged-out state.
- Direct access after logout: attempt to open the products page and verify unauthenticated access is prevented or redirected.
- Refresh/session behavior: verify the observed authentication state after refreshing the products page.
- Playwright storage state: demonstrate creating an authenticated storage-state file in a setup/authentication flow and reusing it in a separate test/project. Keep generated state files out of version control and ensure tests do not leak credentials or authenticated state.

Use the application's documented/demo credentials through environment variables; never embed them in a spec or Page Object.

## Task 2 — Product listing, search, filters, and sorting

Cover product listing behavior that exists in SauceDemo:

- Verify the inventory list is visible and contains product names and prices.
- Search by name and category/price filtering only if those controls exist. Verify the empty-result case only if search is supported.
- Sort by price low-to-high, price high-to-low, and alphabetically, using the available sort control.
- Verify each product's visible name and price, and verify the complete displayed order against a computed expected order.
- Implement a reusable typed helper that accepts the displayed product data and a sort criterion/direction, computes the expected order, and compares actual order against it. Avoid comparing only the first or last item. Define stable handling for equal sort keys.

Do not treat the absence of unsupported search/filter controls as a test pass; report those capabilities as unsupported.

## Task 3 — Shopping cart management

Cover supported SauceDemo cart behavior:

- Add at least two distinct products and verify cart count and line-item details.
- Remove a product and verify the changed cart contents/count.
- Verify displayed product name and price in the cart.
- Verify quantity and subtotal where the application exposes them. Test quantity editing only if supported.
- Refresh and navigate between the products and cart pages to verify the actual cart persistence behavior.
- Add another product after returning to the products page and verify whether previous items remain.
- Add the same product more than once and assert the application's actual behavior (for example, increased quantity or separate behavior); do not assume the outcome.

Keep cart tests independent: create their own state and avoid relying on another test's cart.

## Task 4 — Checkout and order placement

Cover the live SauceDemo checkout flow:

- Add at least two products, open the cart, and begin checkout.
- Validate required customer-information fields with empty and/or boundary input as appropriate. Assert the application's actual validation messages.
- Enter valid customer information from safe deterministic test data, continue to the order overview, and verify product details.
- Verify subtotal, tax, and final amount where displayed. Implement a reusable order-total assertion/helper that validates `subtotal + tax = final amount` using decimal-safe arithmetic and the displayed currency precision.
- Complete checkout and verify the actual order confirmation.
- Verify order history only if the application exposes it; otherwise report it as unsupported.

## Task 5 — DummyJSON authentication API

Use Playwright `APIRequestContext` (or the existing `request` fixture) to cover the documented DummyJSON login contract. At minimum, include:

- Successful login with credentials supplied by environment configuration; assert the documented success status and required non-empty token/user fields without printing tokens.
- Invalid username/password.
- Missing username, missing password, and empty values where meaningful to the API contract.
- Any relevant boundary or malformed-input cases supported by the endpoint contract.

For negative cases, assert the documented status and useful error response shape/message. Confirm current endpoint behavior from DummyJSON documentation before encoding exact status codes or messages. Keep each negative case independent.

## Task 6 — DummyJSON products API

Use the documented DummyJSON products endpoints to cover:

- Fetch all products and verify a successful response, non-empty product collection, and response envelope/shape.
- Validate every returned product has a non-empty ID and name/title, a valid non-negative numeric price, and availability/stock fields where present.
- Validate the response schema using the repository's schema-validation approach (reuse an existing validator/schema if suitable).
- Validate pagination/limit/skip, filtering/search, and sorting only where the documented endpoint supports them. Assert returned values match the requested behavior, not just status codes.
- Request an invalid product ID and verify the documented not-found behavior and response contract.
- Keep route definitions centralized and separately named/configured for DummyJSON; do not alter existing FakeStoreAPI behavior as a shortcut.

### UI/API product comparison challenge

Compare product ID, product name, and price only when there is a verified, deterministic correspondence between a displayed UI product and a DummyJSON product. First inspect the two catalogs. If SauceDemo's product catalog does not map to DummyJSON, do not infer a mapping or weaken assertions; instead use a dedicated test-owned fixture/mock mapping only for a clearly labeled integration test, or report the live-system comparison as not feasible because the catalogs are separate.

## Task 7 — DummyJSON carts API

Cover the documented DummyJSON cart scenarios, including:

- Fetch all carts and a cart by ID; validate status, schema, cart/user IDs, product IDs, quantities, prices, and totals where provided.
- Fetch carts for a user and validate ownership.
- Create/add a cart using the documented endpoint and verify the response reflects the requested products and quantities.
- Update a cart/product quantity and verify the returned representation.
- Delete a cart and verify the documented response.
- Include invalid cart IDs, invalid product IDs/quantities, and boundary cases where supported by the contract.
- Validate pagination/filter/sort only if supported by DummyJSON's documented cart endpoints.
- Treat create/update/delete responses according to the API's actual simulated-data behavior; do not assert persistence across later reads unless the service documents and demonstrates it.
- Keep test data deterministic and independent. Use an existing valid product/user or documented test input; do not depend on prior tests' mutations.

### Cart API-to-UI challenge

The public DummyJSON API cart and SauceDemo UI cart do not share application state. Do not write a false integration assertion against the two unrelated public systems. If demonstrating the challenge is required, create a small isolated test backend/adapter shared by a test-owned UI fixture and API request, add a cart through the API, refresh that fixture's UI, and assert product and quantity. Label this as a mock integration test, document how it starts/stops, and keep it separate from tests of the live public sites. Otherwise, explicitly report the live cross-application scenario as infeasible and retain full independent API and UI cart coverage.

## Expected deliverables

1. Reusable Page Objects for the supported SauceDemo login, inventory, cart, and checkout interactions.
2. Focused, independent Playwright UI specs for supported scenarios in Tasks 1–4.
3. DummyJSON route constants/configuration and focused API specs for Tasks 5–7.
4. Relevant response schemas and reusable sorting/order-total validation helpers where they add value.
5. Safe environment-variable documentation or `.env.example` placeholders, without real credentials/tokens.
6. If built, an isolated and clearly labeled mock integration fixture/backend for shared cart state.
7. A concise completion summary mapping each task to implemented tests, commands run, results, unsupported capabilities, and any unavoidable integration limitation.

## Definition of done

- Tests use TypeScript, Playwright, existing repository conventions, and POM for UI interactions.
- Valid and invalid authentication, cart, checkout, and documented API cases have meaningful assertions.
- Sorting compares the full actual sequence with the expected sequence.
- Order-total validation checks subtotal, tax, and final amount with currency-safe arithmetic.
- Storage state is created/reused without committing generated secrets or state.
- No unsupported SauceDemo feature or cross-application persistence is presented as real functionality.
- The relevant tests/type-check pass, or any failure is reported with the exact command and actionable details.
