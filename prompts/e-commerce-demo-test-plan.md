# Product Catalog Browsing and Selection Test Plan

## Application Overview

The requested URL, https://testautomationpractice.blogspot.com/, is an automation-practice page rather than a complete e-commerce storefront. Exploration found a paginated product table with ID, Name, Price, and Select columns: four pages of five sample products each. The two customer-like operations this UI actually supports are browsing the catalog and selecting listed products with checkboxes. No cart, order, or checkout controls were present, so those behaviors are explicitly out of scope. Scenarios assume a fresh browser session with no product selections and start from the site home page unless specified otherwise.

## Test Scenarios

### 1. Browsing the product catalog

**Seed:** `tests/seed.spec.ts`

#### 1.1. View the first catalog page and product details

**File:** `tests/catalog/browse-catalog.spec.ts`

**Steps:**
  1. Precondition: Start from a fresh browser session at https://testautomationpractice.blogspot.com/ with no product selections.
    - expect: The site home page loads.
  2. Locate the section titled "Pagination Web Table".
    - expect: A table is displayed with ID, Name, Price, and Select columns.
    - expect: The first page shows five products with IDs 1 through 5, including Smartphone ($10.99), Laptop ($19.99), Tablet ($5.99), Smartwatch ($7.99), and Wireless Earbuds ($8.99).
  3. Review each visible product row and its Select checkbox without changing the selections.
    - expect: Each product name and price appears in the same row as its ID and checkbox.
    - expect: All checkboxes remain unchecked.

#### 1.2. Navigate to the final catalog page and back

**File:** `tests/catalog/navigate-catalog-pages.spec.ts`

**Steps:**
  1. Precondition: Start from a fresh browser session at the site home page.
    - expect: The Pagination Web Table initially displays page 1.
  2. Select pagination page 2, then page 3, then page 4.
    - expect: Each selected page becomes the active pagination item and replaces the table rows.
    - expect: Each page displays five distinct products; observed ID ranges are 6-10, 11-15, and 16-20 respectively.
  3. On page 4, verify the final row, then navigate back to page 1.
    - expect: The final row is ID 20, Wireless Mouse 20, priced at $17.99.
    - expect: Page 1 becomes active and IDs 1-5 are shown again.
    - expect: No pagination control points beyond page 4.

### 2. Selecting products from the catalog

**Seed:** `tests/seed.spec.ts`

#### 2.1. Select and deselect one product

**File:** `tests/catalog/select-single-product.spec.ts`

**Steps:**
  1. Precondition: Start from a fresh browser session, open page 1 of the product table, and confirm all product checkboxes are unchecked.
    - expect: The first page displays product rows 1-5 with no selections.
  2. Check the Select checkbox in the Smartphone row (ID 1).
    - expect: The checkbox in the Smartphone row is checked.
    - expect: The other four page-1 checkboxes remain unchecked.
    - expect: The product ID, name, and price remain unchanged.
  3. Uncheck the Smartphone checkbox.
    - expect: The Smartphone checkbox returns to unchecked.
    - expect: All visible product checkboxes are unchecked.

#### 2.2. Select multiple products independently

**File:** `tests/catalog/select-multiple-products.spec.ts`

**Steps:**
  1. Precondition: Start from a fresh browser session and open page 4 of the product table with no selections.
    - expect: Page 4 displays IDs 16-20 and all five checkboxes are unchecked.
  2. Check the Select checkbox for E-Reader (ID 16) and Wireless Mouse 20 (ID 20).
    - expect: Only the E-Reader and Wireless Mouse 20 checkboxes are checked.
    - expect: The three other checkboxes remain unchecked.
    - expect: Each selection remains associated with the correct product row.
  3. Uncheck the E-Reader checkbox.
    - expect: E-Reader becomes unchecked while Wireless Mouse 20 remains checked.
  4. Uncheck Wireless Mouse 20.
    - expect: All product checkboxes on page 4 are unchecked.
