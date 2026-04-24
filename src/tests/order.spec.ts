import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { CountryPage } from '../pages/CountryPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import { PRODUCTS, PROMO_CODE, COUNTRIES, CONFIRMATION_TEXT } from '../utils/testData';

/**
 * Test Suite: Place Order & Order Confirmation
 * Covers the country selection form, the Proceed button, and
 * the confirmation message that appears after a successful order.
 */

test.describe('Place Order & Confirmation', () => {
  let homePage: HomePage;
  let cartPage: CartPage;
  let countryPage: CountryPage;
  let confirmationPage: ConfirmationPage;

  /**
   * Helper: navigates through the full flow up to the country page.
   */
  async function reachCountryPage(
    page: import('@playwright/test').Page,
    productIndex = PRODUCTS.BROCCOLI.index
  ) {
    homePage = new HomePage(page);
    cartPage = new CartPage(page);
    countryPage = new CountryPage(page);
    confirmationPage = new ConfirmationPage(page);

    await homePage.navigate();
    await homePage.addProductToCart(productIndex);
    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();
    await cartPage.placeOrder();
    await countryPage.waitForLoad();
  }

  // -----------------------------------------------------------------------
  // Country page
  // -----------------------------------------------------------------------

  test('should land on the country selection page after placing order', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.expectOnCountryPage();
  });

  test('should display "Choose Country" heading', async ({ page }) => {
    await reachCountryPage(page);
    await expect(countryPage.pageHeading).toBeVisible();
  });

  test('should display a country dropdown with options', async ({ page }) => {
    await reachCountryPage(page);
    const countries = await countryPage.getAvailableCountries();
    expect(countries.length).toBeGreaterThan(10);
  });

  test('should select India from the country dropdown', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.selectCountry(COUNTRIES.INDIA);
    await countryPage.expectCountrySelected(COUNTRIES.INDIA);
  });

  test('should select Australia from the country dropdown', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.selectCountry(COUNTRIES.AUSTRALIA);
    await countryPage.expectCountrySelected(COUNTRIES.AUSTRALIA);
  });

  test('should display the terms/agreement checkbox', async ({ page }) => {
    await reachCountryPage(page);
    await expect(countryPage.agreeCheckbox).toBeVisible();
  });

  test('should check the terms agreement checkbox', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.checkAgreement();
    await countryPage.expectAgreementChecked();
  });

  test('should display Proceed button', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.expectProceedButtonVisible();
  });

  // -----------------------------------------------------------------------
  // Full order confirmation
  // -----------------------------------------------------------------------

  test('should show order confirmation message after successful checkout', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectOrderConfirmed();
  });

  test('should show correct confirmation text', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    const text = await confirmationPage.getConfirmationText();
    expect(text).toContain(CONFIRMATION_TEXT);
  });

  test('should show redirect message after order confirmation', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectRedirectMessageVisible();
  });

  test('should complete order with promo code discount applied', async ({ page }) => {
    homePage = new HomePage(page);
    cartPage = new CartPage(page);
    countryPage = new CountryPage(page);
    confirmationPage = new ConfirmationPage(page);

    await homePage.navigate();
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    await cartPage.applyPromoCode(PROMO_CODE);
    await cartPage.expectDiscountApplied();

    await cartPage.placeOrder();
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectOrderConfirmed();
  });

  test('should complete order with multiple products in cart', async ({ page }) => {
    homePage = new HomePage(page);
    cartPage = new CartPage(page);
    countryPage = new CountryPage(page);
    confirmationPage = new ConfirmationPage(page);

    await homePage.navigate();
    await homePage.addProductToCart(PRODUCTS.BROCCOLI.index);
    await homePage.addProductToCart(PRODUCTS.CAULIFLOWER.index);
    await homePage.addProductToCart(PRODUCTS.TOMATO.index);
    await homePage.openCartPreview();
    await homePage.proceedToCheckout();
    await cartPage.waitForLoad();

    const rowCount = await cartPage.getRowCount();
    expect(rowCount).toBe(3);

    await cartPage.placeOrder();
    await countryPage.completeCheckout(COUNTRIES.INDIA);
    await confirmationPage.expectOrderConfirmed();
  });

  test('should complete full order for Canada', async ({ page }) => {
    await reachCountryPage(page);
    await countryPage.completeCheckout(COUNTRIES.CANADA);
    await confirmationPage.expectOrderConfirmed();
  });
});
