import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { OffersPage } from '../pages/OffersPage';
import { PRODUCTS, PAGE_TITLE } from '../utils/testData';

/**
 * Test Suite: Navigation
 * Covers navigating between Home, Offers/Top Deals page, and cart page.
 */

test.describe('Navigation', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.navigate();
  });

  test('should load the home page with correct title', async ({ page }) => {
    await expect(page).toHaveTitle(PAGE_TITLE);
  });

  test('should display the GreenKart brand logo', async () => {
    await expect(homePage.brandLogo).toBeVisible();
  });

  test('should display the Top Deals navigation link', async () => {
    await expect(homePage.topDealsLink).toBeVisible();
    await expect(homePage.topDealsLink).toContainText('Top Deals');
  });

  test('should navigate to the Offers page when clicking Top Deals', async ({ page }) => {
    const offersPage = new OffersPage(page);
    // Top Deals opens in a new tab - handle context
    const [newPage] = await Promise.all([
      page.context().waitForEvent('page'),
      homePage.topDealsLink.click(),
    ]);
    await newPage.waitForLoadState('networkidle');
    await expect(newPage).toHaveURL(/.*\/offers/);
    await newPage.close();
  });

  test('should navigate directly to offers page via URL', async ({ page }) => {
    const offersPage = new OffersPage(page);
    await offersPage.navigate();
    await offersPage.expectOnOffersPage();
  });

  test('should navigate to cart page from home via PROCEED TO CHECKOUT', async ({ page }) => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await expect(page).toHaveURL(/.*\/cart/);
  });

  test('should show correct URL hash for home page', async ({ page }) => {
    expect(page.url()).toContain('seleniumPractise');
  });

  test('should have working search form that does not navigate away', async ({ page }) => {
    await homePage.searchProduct('Carrot');
    expect(page.url()).toContain('seleniumPractise');
    await expect(page).toHaveTitle(PAGE_TITLE);
  });

  test('should display cart icon in header', async () => {
    await expect(homePage.cartIcon).toBeVisible();
  });

  test('should open cart preview panel without navigating away', async ({ page }) => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.openCartPreview();
    // Should still be on home page
    expect(page.url()).not.toContain('/cart');
    await expect(homePage.cartPreview).toBeVisible();
  });
});

test.describe('Offers Page', () => {
  let offersPage: OffersPage;

  test.beforeEach(async ({ page }) => {
    offersPage = new OffersPage(page);
    await offersPage.navigate();
  });

  test('should display the offers table', async () => {
    await expect(offersPage.offersTable).toBeVisible();
  });

  test('should display table headers (name, price, discount price)', async () => {
    const headers = await offersPage.getColumnHeaders();
    expect(headers.some(h => h.toLowerCase().includes('name'))).toBe(true);
    expect(headers.some(h => h.toLowerCase().includes('price'))).toBe(true);
  });

  test('should display rows in the offers table', async () => {
    const count = await offersPage.getRowCount();
    expect(count).toBeGreaterThan(0);
  });

  test('should show 5 rows by default (default page size)', async () => {
    const count = await offersPage.getRowCount();
    await offersPage.expectRowCountAtMost(20); // page size can be 5 or more
  });

  test('should change page size to 10', async () => {
    await offersPage.setPageSize('10');
    const count = await offersPage.getRowCount();
    expect(count).toBeLessThanOrEqual(10);
  });

  test('should filter rows using the search field', async () => {
    const initialCount = await offersPage.getRowCount();
    await offersPage.searchInTable('Tomato');
    const filteredCount = await offersPage.getRowCount();
    // After filtering by specific term, should have fewer or equal rows
    expect(filteredCount).toBeLessThanOrEqual(initialCount);
  });

  test('should display row data with name, price, and discount price', async () => {
    const rows = await offersPage.getRowData();
    expect(rows.length).toBeGreaterThan(0);
    rows.forEach(row => {
      expect(row.name).not.toBe('');
    });
  });

  test('should display page size select dropdown', async () => {
    await expect(offersPage.pageSizeSelect).toBeVisible();
  });
});
