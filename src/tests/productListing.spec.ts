import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { PRODUCTS, BRAND_NAME_PARTIAL } from '../utils/testData';

/**
 * Test Suite: Product Listing
 * Covers product display, price visibility, quantity stepper controls,
 * and header brand visibility.
 */

test.describe('Product Listing', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.navigate();
  });

  test('should display brand name in header', async () => {
    const brandText = await homePage.getHeaderBrandText();
    expect(brandText.toUpperCase().replace(/\s/g, '')).toContain('GREENKART');
  });

  test('should display at least 10 products on the home page', async () => {
    const count = await homePage.getProductCount();
    expect(count).toBeGreaterThanOrEqual(10);
  });

  test('should display product names', async () => {
    const names = await homePage.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    names.forEach(name => expect(name.trim()).not.toBe(''));
  });

  test('should display correct price for Brocolli', async () => {
    const info = await homePage.getProductInfo(PRODUCTS.BROCCOLI.index);
    expect(info.price).toBe(PRODUCTS.BROCCOLI.price);
    expect(info.name).toContain('Brocolli');
  });

  test('should display correct price for Cauliflower', async () => {
    const info = await homePage.getProductInfo(PRODUCTS.CAULIFLOWER.index);
    expect(info.price).toBe(PRODUCTS.CAULIFLOWER.price);
    expect(info.name).toContain('Cauliflower');
  });

  test('should display correct price for Tomato', async () => {
    const info = await homePage.getProductInfo(PRODUCTS.TOMATO.index);
    expect(info.price).toBe(PRODUCTS.TOMATO.price);
    expect(info.name).toContain('Tomato');
  });

  test('should default quantity to 1 for all products', async () => {
    // Check first 5 products
    for (let i = 0; i < 5; i++) {
      const qty = await homePage.getProductQuantity(i);
      expect(qty).toBe(1);
    }
  });

  test('should increment product quantity using + button', async () => {
    const initialQty = await homePage.getProductQuantity(0);
    await homePage.incrementProductQuantity(0);
    const newQty = await homePage.getProductQuantity(0);
    expect(newQty).toBe(initialQty + 1);
  });

  test('should decrement product quantity using – button', async () => {
    // First increment so we can decrement without going below 1
    await homePage.incrementProductQuantity(0);
    await homePage.incrementProductQuantity(0);
    const afterIncrease = await homePage.getProductQuantity(0);
    expect(afterIncrease).toBe(3);

    await homePage.decrementProductQuantity(0);
    const afterDecrease = await homePage.getProductQuantity(0);
    expect(afterDecrease).toBe(2);
  });

  test('should allow setting quantity to a specific value', async () => {
    await homePage.setProductQuantity(0, 5);
    const qty = await homePage.getProductQuantity(0);
    expect(qty).toBe(5);
  });

  test('should display ADD TO CART button for each product', async () => {
    const count = await homePage.getProductCount();
    for (let i = 0; i < Math.min(count, 5); i++) {
      const btn = homePage.productCards.nth(i).locator('button');
      await expect(btn).toBeVisible();
      await expect(btn).toContainText('ADD TO CART');
    }
  });

  test('should display Top Deals navigation link', async () => {
    await expect(homePage.topDealsLink).toBeVisible();
  });

  test('should display cart icon in header', async () => {
    await expect(homePage.cartIcon).toBeVisible();
  });
});
