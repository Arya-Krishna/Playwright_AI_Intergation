import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SEARCH_TERMS, PAGE_TITLE } from '../utils/testData';

/**
 * Test Suite: Search Functionality
 * Covers product search, empty state, partial match, and reset.
 */

test.describe('Search Functionality', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.navigate();
  });

  test('should display the correct page title', async ({ page }) => {
    await expect(page).toHaveTitle(PAGE_TITLE);
  });

  test('should display all products on initial load', async () => {
    const count = await homePage.getProductCount();
    expect(count).toBeGreaterThan(0);
  });

  test('should search for a product by exact name and filter results', async () => {
    await homePage.searchProduct(SEARCH_TERMS.VALID);
    const count = await homePage.getProductCount();
    expect(count).toBeGreaterThan(0);
    const names = await homePage.getProductNames();
    const allMatch = names.every(n =>
      n.toLowerCase().includes(SEARCH_TERMS.VALID.toLowerCase())
    );
    expect(allMatch).toBe(true);
  });

  test('should search for a product by partial name', async () => {
    await homePage.searchProduct(SEARCH_TERMS.VALID_PARTIAL);
    const count = await homePage.getProductCount();
    expect(count).toBeGreaterThan(0);
    const names = await homePage.getProductNames();
    const allMatch = names.every(n =>
      n.toLowerCase().includes(SEARCH_TERMS.VALID_PARTIAL.toLowerCase())
    );
    expect(allMatch).toBe(true);
  });

  test('should return no products for an invalid search term', async () => {
    await homePage.searchProduct(SEARCH_TERMS.INVALID);
    const count = await homePage.getProductCount();
    expect(count).toBe(0);
  });

  test('should show all products after clearing search', async () => {
    await homePage.searchProduct(SEARCH_TERMS.VALID);
    const filteredCount = await homePage.getProductCount();

    await homePage.clearSearch();
    const allCount = await homePage.getProductCount();

    expect(allCount).toBeGreaterThan(filteredCount);
  });

  test('should show all products for empty search term', async () => {
    await homePage.searchProduct(SEARCH_TERMS.EMPTY);
    const count = await homePage.getProductCount();
    expect(count).toBeGreaterThan(0);
  });

  test('should preserve search input value after search', async () => {
    await homePage.searchProduct(SEARCH_TERMS.VALID);
    const value = await homePage.getSearchInputValue();
    expect(value).toBe(SEARCH_TERMS.VALID);
  });

  test('should find Brocolli product by search', async () => {
    await homePage.searchProduct('Brocolli');
    const count = await homePage.getProductCount();
    expect(count).toBeGreaterThan(0);
    await homePage.expectProductVisible('Brocolli - 1 Kg');
  });

  test('should be case-insensitive for search term', async () => {
    await homePage.searchProduct('carrot');
    const lowerCount = await homePage.getProductCount();

    await homePage.clearSearch();
    await homePage.searchProduct('CARROT');
    const upperCount = await homePage.getProductCount();

    expect(lowerCount).toBe(upperCount);
  });
});
