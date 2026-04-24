import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { PRODUCTS } from '../utils/testData';

/**
 * Test Suite: Cart Operations
 * Covers adding items, cart count badge, cart header totals,
 * opening cart preview, removing items, and empty cart state.
 */

test.describe('Cart Operations', () => {
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.navigate();
  });

  // -----------------------------------------------------------------------
  // Add to cart
  // -----------------------------------------------------------------------

  test('should update cart count when a product is added', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    const count = await homePage.getCartItemCount();
    expect(count).toBe(1);
  });

  test('should update cart total price when a product is added', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    const total = await homePage.getCartTotalPrice();
    expect(total).toBe(PRODUCTS.BROCCOLI.price);
  });

  test('should show cart badge count of 1 after adding one item', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    const badge = await homePage.getCartBadgeCount();
    expect(badge).toBe(1);
  });

  test('should add multiple different products to cart', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);
    await homePage.addProductToCart(PRODUCTS.TOMATO.index);

    const count = await homePage.getCartItemCount();
    expect(count).toBe(3);
  });

  test('should accumulate total correctly for multiple products', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);

    const total = await homePage.getCartTotalPrice();
    const expected = PRODUCTS.BROCCOLI.price + PRODUCTS.CAULIFLOWER.price;
    expect(total).toBe(expected);
  });

  test('should include quantity in total when quantity > 1', async () => {
    await homePage.incrementProductQuantity(PRODUCTS.BROCCOLI.index);
    // qty is now 2
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);

    const total = await homePage.getCartTotalPrice();
    expect(total).toBe(PRODUCTS.BROCCOLI.price * 2);
  });

  // -----------------------------------------------------------------------
  // Cart preview panel
  // -----------------------------------------------------------------------

  test('should open cart preview when clicking cart icon', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.openCartPreview();
    const visible = await homePage.isCartPreviewVisible();
    expect(visible).toBe(true);
  });

  test('should show added product in cart preview', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.openCartPreview();

    const names = await homePage.getCartPreviewItemNames();
    expect(names.some(n => n.includes('Brocolli'))).toBe(true);
  });

  test('should show correct item count in cart preview', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);
    await homePage.openCartPreview();

    const previewCount = await homePage.getCartPreviewItemCount();
    expect(previewCount).toBe(2);
  });

  test('should show correct amounts in cart preview', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.openCartPreview();

    const amounts = await homePage.getCartPreviewItemAmounts();
    expect(amounts).toContain(PRODUCTS.BROCCOLI.price);
  });

  // -----------------------------------------------------------------------
  // Remove items
  // -----------------------------------------------------------------------

  test('should remove an item from cart preview', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);
    await homePage.openCartPreview();

    await homePage.removeCartPreviewItem('Brocolli');

    const names = await homePage.getCartPreviewItemNames();
    expect(names.some(n => n.includes('Brocolli'))).toBe(false);
  });

  test('should update cart count after removing an item', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);
    await homePage.openCartPreview();
    await homePage.removeCartPreviewItem('Brocolli');

    const count = await homePage.getCartItemCount();
    expect(count).toBe(1);
  });

  // -----------------------------------------------------------------------
  // Empty cart
  // -----------------------------------------------------------------------

  test('should show empty cart message when no products are added', async () => {
    await homePage.openCartPreview();
    const isEmpty = await homePage.isCartEmpty();
    expect(isEmpty).toBe(true);
  });

  test('should show empty cart after removing all items', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.openCartPreview();
    await homePage.removeCartPreviewItem('Brocolli');

    const isEmpty = await homePage.isCartEmpty();
    expect(isEmpty).toBe(true);
  });

  test('should have 0 items count on initial page load', async () => {
    const count = await homePage.getCartItemCount();
    expect(count).toBe(0);
  });

  test('should have 0 total price on initial page load', async () => {
    const total = await homePage.getCartTotalPrice();
    expect(total).toBe(0);
  });

  // -----------------------------------------------------------------------
  // PROCEED TO CHECKOUT availability
  // -----------------------------------------------------------------------

  test('should show PROCEED TO CHECKOUT button in cart preview after adding item', async () => {
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.openCartPreview();
    await expect(homePage.proceedToCheckoutBtn).toBeVisible();
    await expect(homePage.proceedToCheckoutBtn).toContainText('PROCEED TO CHECKOUT');
  });
});
