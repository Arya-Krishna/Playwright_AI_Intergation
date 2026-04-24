# GreenKart E2E Test Suite

Playwright-based end-to-end test suite for [GreenKart](https://rahulshettyacademy.com/seleniumPractise/) — a practice e-commerce site for vegetables and fruits.

---

## Project Structure

```
D:/playwright/
├── playwright.config.ts          # Playwright configuration (HTML reporter, timeouts, browser)
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # npm scripts and dependencies
├── playwright-report/            # Generated HTML report (after running tests)
│
└── src/
    ├── pages/                    # Page Object Model classes
    │   ├── HomePage.ts           # Product listing, search, quantity controls, cart header
    │   ├── CartPage.ts           # Cart/order summary table, promo code, totals
    │   ├── CountryPage.ts        # Country dropdown, agreement checkbox, Proceed button
    │   ├── ConfirmationPage.ts   # Order confirmation message
    │   └── OffersPage.ts         # Top Deals paginated table and search
    │
    ├── tests/                    # Test spec files
    │   ├── search.spec.ts        # Product search tests
    │   ├── productListing.spec.ts# Product display, prices, quantity stepper
    │   ├── cart.spec.ts          # Add to cart, remove, empty cart, cart preview
    │   ├── checkout.spec.ts      # Checkout page, promo codes, totals
    │   ├── order.spec.ts         # Country selection, place order, confirmation
    │   ├── navigation.spec.ts    # Navigation between pages, Offers page
    │   └── e2e.spec.ts           # Full end-to-end purchase flows
    │
    └── utils/
        ├── testData.ts           # Centralised test data (product names/prices, coupon code, URLs)
        └── helpers.ts            # Shared helper functions across test files
```

---

## Page Object Model Design

Each page/component of the application has a dedicated class in `src/pages/`:

| Page Class | URL / Route | Responsibility |
|---|---|---|
| `HomePage` | `/seleniumPractise/` | Search bar, product grid, quantity stepper, cart header, cart preview panel |
| `CartPage` | `#/cart` | Order summary table, promo code entry, discount display, Place Order button |
| `CountryPage` | `#/country` | Country dropdown, agreement checkbox, Proceed button |
| `ConfirmationPage` | `#/country` (post-order) | "Thank you" confirmation message |
| `OffersPage` | `#/offers` | Paginated product deals table, table search, page-size selector |

Each page class:
- Declares all locators as `readonly` properties in the constructor
- Exposes action methods (`searchProduct()`, `addProductToCart()`, etc.)
- Exposes assertion helpers (`expectOrderConfirmed()`, `expectDiscountApplied()`, etc.)
- Does **not** contain `test()` or `expect()` calls — those live exclusively in spec files

---

## Test Coverage

### search.spec.ts — Search Functionality (9 tests)
- Page title verification
- Product count on initial load
- Exact name search
- Partial name search
- No results for invalid term
- Reset/clear search
- Empty search shows all products
- Search input value preserved
- Case-insensitive search

### productListing.spec.ts — Product Listing (13 tests)
- Brand name displayed
- At least 10 products visible
- Product names not empty
- Correct prices for Broccoli, Cauliflower, Tomato
- Default quantity = 1
- Increment quantity (+)
- Decrement quantity (-)
- Set quantity to specific value
- ADD TO CART button present per product
- Top Deals link visible
- Cart icon visible

### cart.spec.ts — Cart Operations (16 tests)
- Cart count increments on add
- Cart total updates on add
- Cart badge count after adding
- Multiple products in cart
- Accumulated total for multiple products
- Quantity > 1 reflected in total
- Cart preview panel opens
- Added product visible in preview
- Correct item count in preview
- Correct amounts in preview
- Remove item from cart preview
- Cart count updates after remove
- Empty cart message on initial state
- Empty cart after removing all items
- Zero item count on load
- Zero price on load

### checkout.spec.ts — Checkout Page (15 tests)
- Navigation to checkout URL
- Added product in cart table
- Correct price in table row
- Row total = price × quantity
- Correct total for single product
- Correct total for multiple products
- 0% discount before promo
- Discount applied after valid promo code (`rahulshettyacademy`)
- Total after discount is less than original
- No discount for invalid promo code
- Correct row count for multiple products
- Place Order button visible
- Navigate to country page after Place Order
- Promo code input field visible
- Apply button visible

### order.spec.ts — Place Order & Confirmation (13 tests)
- Arrives at country selection page
- "Choose Country" heading visible
- Country dropdown has options
- Select India
- Select Australia
- Checkbox visible
- Check agreement checkbox
- Proceed button visible
- Order confirmation message shown
- Correct confirmation text
- Redirect message visible
- Order with promo code discount
- Order with multiple products

### navigation.spec.ts — Navigation (16 tests)
- Home page title
- GreenKart brand visible
- Top Deals link visible and text
- Top Deals opens in new tab on Offers page
- Direct navigation to offers URL
- Navigate to cart page via checkout flow
- Home URL contains expected path
- Search does not navigate away
- Cart icon in header
- Cart preview without navigation
- Offers table visible
- Table headers (name, price)
- Rows present in offers table
- Page size <= 20 by default
- Change page size to 10
- Table search filter

### e2e.spec.ts — End-to-End Flows (6 tests)
- Single product purchase (no promo)
- Single product purchase WITH promo code
- Multiple products purchase
- Search > add > purchase
- Add item, remove it, add different item, purchase
- Increase quantity before adding, verify in checkout

**Total: ~88 tests**

---

## Setup

### Prerequisites
- Node.js >= 18

### Install

```bash
npm install
npx playwright install chromium
```

---

## Running Tests

```bash
# Run all tests (headless, generates HTML report)
npm test

# Run a specific suite
npm run test:search
npm run test:cart
npm run test:checkout
npm run test:order
npm run test:navigation
npm run test:e2e

# Run in headed mode (browser visible)
npm run test:headed

# Run in debug mode (step through)
npm run test:debug

# Open the HTML report after a test run
npm run report
```

---

## HTML Report

Playwright's built-in HTML reporter is configured in `playwright.config.ts`.

After running `npm test`, open the report:

```bash
npm run report
# or directly:
npx playwright show-report
```

The report is saved to `playwright-report/` and includes:
- Pass/fail status per test
- Test duration
- Screenshots on failure
- Video on failure
- Traces on failure (openable in Playwright Trace Viewer)

---

## Configuration

Key settings in `playwright.config.ts`:

| Setting | Value | Notes |
|---|---|---|
| `testDir` | `./src/tests` | Where spec files live |
| `reporter` | `html` + `list` | HTML report + console list |
| `workers` | `1` | Sequential (site has shared state) |
| `retries` | `1` (local) / `2` (CI) | Retry flaky tests |
| `timeout` | `60s` per test | Generous for slow network |
| `baseURL` | GreenKart URL | All `page.goto('/')` resolve here |
| `screenshot` | `only-on-failure` | Auto-capture on failure |
| `video` | `retain-on-failure` | Video saved only when test fails |
| `trace` | `retain-on-failure` | Trace saved only when test fails |

---

## Promo Code

The discount coupon used in tests is: **`rahulshettyacademy`**

This is defined in `src/utils/testData.ts` as `PROMO_CODE`.

---

## Notes

- Tests run sequentially (`workers: 1`) because the application uses browser-side state (no real user accounts) — parallel runs would not cause conflicts but sequential execution is more stable on a shared practice server.
- The site auto-redirects to home after order confirmation; tests capture the message before the redirect occurs.
- The Offers page opens in a new browser tab; the navigation test captures the new page context accordingly.
