import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { CountryPage } from '../pages/CountryPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import { PRODUCTS, PROMO_CODE, COUNTRIES, CONFIRMATION_TEXT } from '../utils/testData';

/**
 * Test Suite: End-to-End Flows
 * Complete user journey tests covering the full purchase workflow.
 */

test.describe('End-to-End Purchase Flows', () => {

  test('E2E: single product purchase without promo code', async ({ page }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const countryPage = new CountryPage(page);
    const confirmationPage = new ConfirmationPage(page);

    // 1. Navigate to home
    await homePage.navigate();
    await expect(page).toHaveTitle('GreenKart - veg and fruits kart');

    // 2. Verify products are displayed
    const productCount = await homePage.getProductCount();
    expect(productCount).toBeGreaterThan(0);

    // 3. Add Broccoli to cart
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    expect(await homePage.getCartItemCount()).toBe(1);
    expect(await homePage.getCartTotalPrice()).toBe(PRODUCTS.BROCCOLI.price);

    // 4. Open cart preview and verify
    await homePage.openCartPreview();
    const cartNames = await homePage.getCartPreviewItemNames();
    expect(cartNames.some(n => n.includes('Brocolli'))).toBe(true);

    // 5. Proceed to checkout
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();
    await expect(page).toHaveURL(/.*\/cart/);

    // 6. Verify cart table
    const rows = await cartPage.getCartRows();
    expect(rows.length).toBe(1);
    expect(rows[0].name).toContain('Brocolli');
    expect(rows[0].price).toBe(PRODUCTS.BROCCOLI.price);

    // 7. Verify totals
    expect(await cartPage.getTotalAmount()).toBe(PRODUCTS.BROCCOLI.price);
    expect(await cartPage.getDiscountPercent()).toBe(0);

    // 8. Place order
    await cartPage.placeOrder();
    await countryPage.waitForLoad();

    // 9. Select country and agree
    await countryPage.selectCountry(COUNTRIES.INDIA);
    await countryPage.checkAgreement();
    await countryPage.clickProceed();

    // 10. Verify confirmation
    await confirmationPage.expectOrderConfirmed();
    const confirmText = await confirmationPage.getConfirmationText();
    expect(confirmText).toContain(CONFIRMATION_TEXT);
  });

  test('E2E: single product purchase WITH promo code discount', async ({ page }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const countryPage = new CountryPage(page);
    const confirmationPage = new ConfirmationPage(page);

    await homePage.navigate();

    // Add product with quantity 2
    await homePage.incrementProductQuantity(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);

    expect(await homePage.getCartTotalPrice()).toBe(PRODUCTS.BROCCOLI.price * 2);

    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    // Verify total before discount
    const totalBefore = await cartPage.getTotalAmount();
    expect(totalBefore).toBe(PRODUCTS.BROCCOLI.price * 2);

    // Apply promo code
    await cartPage.applyPromoCode(PROMO_CODE);
    const discountPct = await cartPage.getDiscountPercent();
    expect(discountPct).toBeGreaterThan(0);

    const totalAfter = await cartPage.getTotalAfterDiscount();
    expect(totalAfter).toBeLessThan(totalBefore);

    // Complete purchase
    await cartPage.placeOrder();
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectOrderConfirmed();
  });

  test('E2E: multiple products purchase flow', async ({ page }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const countryPage = new CountryPage(page);
    const confirmationPage = new ConfirmationPage(page);

    await homePage.navigate();

    // Add three products
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);
    await homePage.addProductToCart(PRODUCTS.CARROT.index);

    const expectedTotal = PRODUCTS.BROCCOLI.price + PRODUCTS.CAULIFLOWER.price + PRODUCTS.CARROT.price;
    expect(await homePage.getCartItemCount()).toBe(3);
    expect(await homePage.getCartTotalPrice()).toBe(expectedTotal);

    await homePage.openCartPreview();
    const previewCount = await homePage.getCartPreviewItemCount();
    expect(previewCount).toBe(3);

    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    // All three rows visible
    await cartPage.expectRowCount(3);
    expect(await cartPage.getTotalAmount()).toBe(expectedTotal);

    await cartPage.placeOrder();
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectOrderConfirmed();
  });

  test('E2E: search, add to cart, then purchase', async ({ page }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const countryPage = new CountryPage(page);
    const confirmationPage = new ConfirmationPage(page);

    await homePage.navigate();

    // Search for tomato
    await homePage.searchProduct('Tomato');
    const results = await homePage.getProductCount();
    expect(results).toBeGreaterThan(0);

    const names = await homePage.getProductNames();
    expect(names.every(n => n.toLowerCase().includes('tomato'))).toBe(true);

    // Add first result to cart
    await homePage.addProductToCart(0);
    expect(await homePage.getCartItemCount()).toBe(1);

    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    await cartPage.placeOrder();
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectOrderConfirmed();
  });

  test('E2E: add item, remove it, add different item, then purchase', async ({ page }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const countryPage = new CountryPage(page);
    const confirmationPage = new ConfirmationPage(page);

    await homePage.navigate();

    // Add two products
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);
    expect(await homePage.getCartItemCount()).toBe(2);

    // Open cart preview and remove Broccoli
    await homePage.openCartPreview();
    await homePage.removeCartPreviewItem('Brocolli');

    // Cart should now have only Cauliflower
    expect(await homePage.getCartItemCount()).toBe(1);
    const names = await homePage.getCartPreviewItemNames();
    expect(names.some(n => n.includes('Cauliflower'))).toBe(true);
    expect(names.some(n => n.includes('Brocolli'))).toBe(false);

    // Complete purchase
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    const rows = await cartPage.getCartRows();
    expect(rows.length).toBe(1);
    expect(rows[0].name).toContain('Cauliflower');

    await cartPage.placeOrder();
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectOrderConfirmed();
  });

  test('E2E: increase quantity before adding to cart', async ({ page }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const countryPage = new CountryPage(page);
    const confirmationPage = new ConfirmationPage(page);

    await homePage.navigate();

    // Set quantity to 3 for Broccoli
    await homePage.incrementProductQuantity(PRODUCTS.BROCCOLI.index);
    await homePage.incrementProductQuantity(PRODUCTS.BROCCOLI.index);
    const qty = await homePage.getProductQuantity(PRODUCTS.BROCCOLI.index);
    expect(qty).toBe(3);

    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);

    // Header should reflect quantity 3 but item count 1
    expect(await homePage.getCartItemCount()).toBe(1);
    expect(await homePage.getCartTotalPrice()).toBe(PRODUCTS.BROCCOLI.price * 3);

    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    const rows = await cartPage.getCartRows();
    expect(rows[0].quantity).toBe(3);
    expect(rows[0].total).toBe(PRODUCTS.BROCCOLI.price * 3);

    await cartPage.placeOrder();
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectOrderConfirmed();
  });
});
