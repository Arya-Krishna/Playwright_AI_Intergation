/**
 * Central test data for GreenKart E2E tests.
 * Keep all magic strings/numbers here so tests stay DRY.
 */

export const BASE_URL = 'https://rahulshettyacademy.com/seleniumPractise/';

export const PROMO_CODE = 'rahulshettyacademy';

export const PRODUCTS = {
  BROCCOLI: { name: 'Brocolli - 1 Kg', price: 120, index: 0 },
  CAULIFLOWER: { name: 'Cauliflower - 1 Kg', price: 60, index: 1 },
  CUCUMBER: { name: 'Cucumber - 1 Kg', price: 48, index: 2 },
  BEETROOT: { name: 'Beetroot - 1 Kg', price: 32, index: 3 },
  CARROT: { name: 'Carrot - 1 Kg', price: 56, index: 4 },
  TOMATO: { name: 'Tomato - 1 Kg', price: 16, index: 5 },
  BEANS: { name: 'Beans - 1 Kg', price: 82, index: 6 },
  BRINJAL: { name: 'Brinjal - 1 Kg', price: 35, index: 7 },
  CAPSICUM: { name: 'Capsicum', price: 60, index: 8 },
  MUSHROOM: { name: 'Mushroom - 1 Kg', price: 75, index: 9 },
} as const;

export const SEARCH_TERMS = {
  VALID: 'Carrot',
  VALID_PARTIAL: 'Tom',
  INVALID: 'XYZ_NONEXISTENT_PRODUCT',
  EMPTY: '',
} as const;

export const COUNTRIES = {
  INDIA: 'India',
  AUSTRALIA: 'Australia',
  CANADA: 'Canada',
} as const;

export const PAGE_TITLE = 'GreenKart - veg and fruits kart';
export const BRAND_NAME_PARTIAL = 'GREENKART';

export const CONFIRMATION_TEXT = 'Thank you, your order has been placed successfully';
export const REDIRECT_TEXT = "You'll be redirected to Home page shortly!!";
