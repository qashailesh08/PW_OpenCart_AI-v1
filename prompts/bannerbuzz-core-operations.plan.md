# BannerBuzz Core User Operations Test Plan

## Application Overview

A browser-based test plan for BannerBuzz's five core e-commerce operations, based on live UI exploration of the homepage, search results, product configurator, cart, and one-page checkout. Assumes a fresh browser profile for every test, a U.S. region/country selection, and no real payment or order submission.

## Test Scenarios

### 1. BannerBuzz Core User Operations

**Seed:** `tests/seed.spec.ts`

#### 1.1. Search for a product and open a matching result

**File:** `tests/bannerbuzz-search.spec.ts`

**Steps:**
  1. Start from a fresh homepage with cookies accepted and the U.S. country prompt dismissed.
    - expect: The homepage loads with a visible search textbox and Search button.
  2. Submit an empty search by leaving the search textbox blank and clicking Search.
    - expect: The application does not navigate to an irrelevant or misleading result page.
    - expect: The user is kept on the homepage or shown an explicit validation/message for an empty query.
  3. Enter whitespace-only text and submit Search.
    - expect: Whitespace is treated as an empty query; no unrelated product list is displayed.
    - expect: The UI provides a clear validation message or remains on the homepage.
  4. Enter "Custom Vinyl Banners" and submit Search.
    - expect: The URL changes to a search-results route and the page heading identifies the query.
    - expect: Relevant Custom Vinyl Banners results appear, including a Custom Vinyl Banners product link.
  5. Open the first Custom Vinyl Banners result.
    - expect: A product detail page opens for Custom Vinyl Banners.
    - expect: The product title, rating/review count, size controls, hanging options, quantity controls, and design-method action are visible.
  6. Use browser Back from the product page.
    - expect: The search-results page is restored with the same query and result list.

#### 1.2. Browse categories and reach a product through navigation

**File:** `tests/bannerbuzz-browse.spec.ts`

**Steps:**
  1. Start from a fresh homepage with cookies accepted and the U.S. country prompt dismissed.
    - expect: The homepage shows the primary navigation categories and category discovery content.
  2. Open the Banners category from the main navigation.
    - expect: The category page loads and breadcrumbs identify Banners.
    - expect: The page lists relevant banner products or subcategories.
  3. From the Banners category, open the Vinyl Banners subcategory.
    - expect: The URL and breadcrumb identify Vinyl Banners.
    - expect: The results contain vinyl banner products rather than unrelated categories.
  4. Open a product such as Custom Vinyl Banners from the result list.
    - expect: The product detail page loads with the correct product title and configuration controls.
  5. Navigate Back twice or use the breadcrumbs to return to the category page.
    - expect: The previously visited category state is restored and no broken route or blank page appears.
  6. Use a category link that does not exist or an invalid category URL.
    - expect: The application returns a clear not-found or redirect state rather than a blank page or server error.
    - expect: The user can recover through the home link or primary navigation.

#### 1.3. Configure a custom vinyl banner and add it to the cart

**File:** `tests/bannerbuzz-configure.spec.ts`

**Steps:**
  1. Start from a fresh product page for Custom Vinyl Banners.
    - expect: The product title, 4.4 rating/review count, SKU, delivery estimate, size controls, print-side options, hanging options, quantity controls, and design-method action are visible.
  2. Select a standard size such as 3 x 2.
    - expect: The selected size is clearly highlighted and the configuration summary or price updates consistently.
  3. Select Custom Size and enter zero, a negative value, or a non-numeric value for width or height.
    - expect: The UI rejects the invalid value with a clear validation message.
    - expect: The product is not added to the cart and no invalid price is shown.
  4. Enter valid custom dimensions, for example 3 ft by 2 ft.
    - expect: The custom dimensions are accepted and the price/summary reflects the valid configuration.
  5. Choose Single Sided, a hanging option, and a quantity greater than one.
    - expect: All selections remain visible, quantity is accepted, and price totals update without stale or conflicting values.
  6. Click Select Design Method.
    - expect: A design-method dialog appears with Design Online, Upload Artwork, Hire A Designer, and Skip for now options.
  7. Choose Skip for now, I’ll do this later.
    - expect: The dialog closes and the product is added to the cart.
    - expect: An add-to-cart confirmation appears with Continue Shopping and Go to Cart actions.
  8. Click Go to Cart.
    - expect: The browser navigates to /checkout/cart.
    - expect: The cart contains one Custom Vinyl Banners item with the selected size, quantity, and options.

#### 1.4. Review and manage the shopping cart

**File:** `tests/bannerbuzz-cart.spec.ts`

**Steps:**
  1. Start with one Custom Vinyl Banners item in the cart from the configuration test.
    - expect: The cart page shows 1 item, product details, subtotal, shipping, assurance option, total, and Proceed to Checkout.
  2. Change the item quantity using the cart controls.
    - expect: The quantity value changes and subtotal, shipping, saved amount, and grand total recalculate consistently.
    - expect: No negative or zero quantity is accepted.
  3. Apply an invalid coupon code.
    - expect: A clear invalid-coupon message appears.
    - expect: The cart total does not change and the user remains on the cart page.
  4. Apply a valid coupon code if one is available for the test environment.
    - expect: The coupon is accepted and the discount is reflected in the order summary.
    - expect: The final total is reduced by the expected amount.
  5. Toggle the assurance/protection option and free design proof option.
    - expect: Each selection updates its line item and total immediately.
    - expect: The cart summary remains internally consistent.
  6. Use Remove for the cart item.
    - expect: The item is removed and the cart shows an empty-cart state with a path back to shopping.
    - expect: The order summary no longer includes removed-item pricing.
  7. Restore the item and click Proceed to Checkout.
    - expect: The cart navigates to /onepagecheckout with the item and current totals carried over.

#### 1.5. Complete guest checkout validation and stop before real payment

**File:** `tests/bannerbuzz-checkout.spec.ts`

**Steps:**
  1. Start from a cart containing one valid Custom Vinyl Banners item and click Proceed to Checkout.
    - expect: The one-page checkout loads with Shopping Cart, Checkout As Guest, Shipping & Billing Address, Shipping Method, Payment Method, Order Summary, and Place Your Order.
  2. Leave the email field blank and click Place Your Order.
    - expect: The checkout displays a required-email validation message.
    - expect: No order is submitted and the user remains on checkout.
  3. Enter an invalid email such as "not-an-email" and submit.
    - expect: An email-format validation message appears.
    - expect: The invalid email is not accepted.
  4. Enter a valid email and leave required shipping fields blank.
    - expect: Required shipping fields are identified with clear messages.
    - expect: No payment or order submission occurs.
  5. Enter valid guest shipping and billing details, including a valid U.S. address.
    - expect: Address fields accept the values and validation clears for completed fields.
    - expect: The selected shipping method and estimated delivery are visible.
  6. Choose an available shipping method.
    - expect: The method is selected and the shipping cost/estimated delivery in the order summary updates consistently.
  7. Review payment options and select a non-real payment method such as PayPal or Pay Later if available.
    - expect: The selected payment option is highlighted and its required follow-up fields or redirect behavior is shown.
    - expect: No external payment or real transaction is performed.
  8. Verify the order summary against the cart.
    - expect: Item name, quantity, subtotal, shipping, Assurance Plus, discounts, and grand total match the cart and the selected shipping option.
    - expect: The terms-and-conditions link is available.
  9. Click Place Your Order only in a test environment configured for mock or sandbox payment.
    - expect: The system either completes a mock order and shows a confirmation, or clearly blocks real submission with a test-mode message.
    - expect: No real payment is charged and no production order is created.
