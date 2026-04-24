import { Page } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { CartPage } from '../pages/CartPage';
import { CountryPage } from '../pages/CountryPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import { PRODUCTS, PROMO_CODE } from './testData';

/**
 * Shared helper actions that orchestrate multiple page objects together.
 * These are reused across test files to avoid duplication.
 */

export interface CheckoutOptions {
  applyPromo?: boolean;
  country?: string;
}

/**
 * Adds a single product (by index) to the cart from the home page.
 */
export async function addProductByIndex(
  homePage: HomePage,
  index: number,
  quantity: number = 1
): Promise<void> {
  if (quantity > 1) {
    for (let i = 1; i < quantity; i++) {
      await homePage.incrementProductQuantity(index);
    }
  }
  await homePage.addProductToCart(index);
}

/**
 * Full happy-path: add products -> open cart -> checkout -> country -> confirm.
 * Returns true when the confirmation message is visible.
 */
export async function completeFullPurchaseFlow(
  page: Page,
  productIndices: number[],
  options: CheckoutOptions = {}
): Promise<boolean> {
  const homePage = new HomePage(page);
  const cartPage = new CartPage(page);
  const countryPage = new CountryPage(page);
  const confirmationPage = new ConfirmationPage(page);

  await homePage.navigate();

  for (const idx of productIndices) {
    await homePage.addProductToCart(idx);
  }

  await homePage.openCartPreview();
  await homePage.proceedToCheckout();
  await cartPage.waitForLoad();

  if (options.applyPromo) {
    await cartPage.applyPromoCode(PROMO_CODE);
  }

  await cartPage.placeOrder();
  await countryPage.completeCheckout(options.country ?? 'India');

  return confirmationPage.isConfirmationVisible();
}

/**
 * Returns the expected cart total for a list of product indices.
 * Uses the PRODUCTS enum prices (approximate — does not account for qty changes).
 */
export function calculateExpectedTotal(productIndices: number[]): number {
  const priceMap: Record<number, number> = {
    0: PRODUCTS.BROCCOLI.price,
    1: PRODUCTS.CAULIFLOWER.price,
    2: PRODUCTS.CUCUMBER.price,
    3: PRODUCTS.BEETROOT.price,
    4: PRODUCTS.CARROT.price,
    5: PRODUCTS.TOMATO.price,
    6: PRODUCTS.BEANS.price,
    7: PRODUCTS.BRINJAL.price,
    8: PRODUCTS.CAPSICUM.price,
    9: PRODUCTS.MUSHROOM.price,
  };
  return productIndices.reduce((sum, idx) => sum + (priceMap[idx] ?? 0), 0);
}

/**
 * Waits for the URL to settle on a specific hash route segment.
 */
export async function waitForRoute(page: Page, routeSegment: string): Promise<void> {
  await page.waitForURL(`**#/${routeSegment}`, { timeout: 15000 });
}
