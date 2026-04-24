import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { PRODUCTS, PROMO_CODE } from '../utils/testData';

/**
 * Test Suite: Checkout / Cart Page (#/cart)
 * Covers the order summary table, promo code/discount, and Place Order button.
 */

test.describe('Checkout Page', () => {
  let homePage: HomePage;
  let cartPage: CartPage;

  /**
   * Helper: adds a product to the cart and navigates to the checkout page.
   */
  async function goToCheckout(page: import('@playwright/test').Page, productIndex = 0) {
    homePage = new HomePage(page);
    cartPage = new CartPage(page);

    await homePage.navigate();
    await homePage.addProductToCart(productIndex);
    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();
  }

  test('should navigate to checkout page after clicking PROCEED TO CHECKOUT', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await expect(page).toHaveURL(/.*\/cart/);
  });

  test('should display added product in cart table', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    const rows = await cartPage.getCartRows();
    expect(rows.length).toBeGreaterThan(0);
    const broccoliRow = rows.find(r => r.name.includes('Brocolli'));
    expect(broccoliRow).toBeDefined();
  });

  test('should display correct product price in cart table', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    const rows = await cartPage.getCartRows();
    const row = rows.find(r => r.name.includes('Brocolli'));
    expect(row?.price).toBe(PRODUCTS.BROCCOLI.price);
  });

  test('should display correct row total (price x quantity)', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    const rows = await cartPage.getCartRows();
    const row = rows.find(r => r.name.includes('Brocolli'));
    expect(row?.total).toBe(row!.price * row!.quantity);
  });

  test('should show correct total amount for a single product', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    const total = await cartPage.getTotalAmount();
    expect(total).toBe(PRODUCTS.BROCCOLI.price);
  });

  test('should show correct total amount for multiple products', async ({ page }) => {
    homePage = new HomePage(page);
    cartPage = new CartPage(page);

    await homePage.navigate();
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);
    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    const total = await cartPage.getTotalAmount();
    const expected = PRODUCTS.BROCCOLI.price + PRODUCTS.CAULIFLOWER.price;
    expect(total).toBe(expected);
  });

  test('should show 0% discount before applying promo code', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await cartPage.expectNoDiscount();
  });

  test('should apply promo code and show discount percentage', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await cartPage.applyPromoCode(PROMO_CODE);
    await cartPage.expectDiscountApplied();
  });

  test('should reduce total after discount when promo code applied', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await cartPage.applyPromoCode(PROMO_CODE);
    await cartPage.expectTotalAfterDiscountLessThanTotal();
  });

  test('should not apply discount for invalid promo code', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await cartPage.applyPromoCode('INVALIDCODE123');
    await page.waitForTimeout(3000);
    await cartPage.expectNoDiscount();
  });

  test('should show correct number of rows for multiple products', async ({ page }) => {
    homePage = new HomePage(page);
    cartPage = new CartPage(page);

    await homePage.navigate();
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.TOMATO.index);
    await homePage.addProductToCart(PRODUCTS.CARROT.index);
    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    await cartPage.expectRowCount(3);
  });

  test('should display Place Order button on checkout page', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await expect(cartPage.placeOrderBtn).toBeVisible();
  });

  test('should navigate to country page after clicking Place Order', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await cartPage.placeOrder();
    await expect(page).toHaveURL(/.*\/country/);
  });

  test('should display promo code input field', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await expect(cartPage.promoCodeInput).toBeVisible();
  });

  test('should display Apply button for promo code', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    await expect(cartPage.applyPromoBtn).toBeVisible();
  });

  test('should show discount amount less than original total after promo applied', async ({ page }) => {
    await goToCheckout(page, PRODUCTS.BROCCOLI.index);
    const originalTotal = await cartPage.getTotalAmount();
    await cartPage.applyPromoCode(PROMO_CODE);
    const discountedTotal = await cartPage.getTotalAfterDiscount();
    expect(discountedTotal).toBeLessThan(originalTotal);
  });
});
