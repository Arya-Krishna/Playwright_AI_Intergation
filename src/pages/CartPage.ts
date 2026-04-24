import { Page, Locator, expect } from '@playwright/test';

export interface CartRowInfo {
  name: string;
  quantity: number;
  price: number;
  total: number;
}

/**
 * CartPage - Page Object for the cart/checkout page (#/cart)
 * Covers the order summary table, promo code entry, and discount info.
 */
export class CartPage {
  readonly page: Page;

  // Cart table
  readonly cartTable: Locator;
  readonly cartTableRows: Locator;

  // Promo/coupon
  readonly promoCodeInput: Locator;
  readonly applyPromoBtn: Locator;
  readonly promoStatus: Locator;

  // Order totals
  readonly itemCountDisplay: Locator;
  readonly totalAmountDisplay: Locator;
  readonly discountPercentDisplay: Locator;
  readonly totalAfterDiscountDisplay: Locator;

  // Actions
  readonly placeOrderBtn: Locator;

  constructor(page: Page) {
    this.page = page;

    this.cartTable = page.locator('#productCartTables');
    this.cartTableRows = page.locator('#productCartTables tbody tr');

    this.promoCodeInput = page.locator('input.promoCode');
    this.applyPromoBtn = page.locator('button.promoBtn');
    this.promoStatus = page.locator('.promoInfo, .promo-info');

    this.itemCountDisplay = page.locator('b:has-text("No. of Items") + text, b:has-text("No. of Items")');
    this.totalAmountDisplay = page.locator('span.totAmt');
    this.discountPercentDisplay = page.locator('span.discountPerc');
    this.totalAfterDiscountDisplay = page.locator('span.discountAmt');

    this.placeOrderBtn = page.locator('button', { hasText: 'Place Order' });
  }

  async waitForLoad(): Promise<void> {
    await this.page.waitForSelector('#productCartTables', { timeout: 15000 });
  }

  // -----------------------------------------------------------------------
  // Cart table helpers
  // -----------------------------------------------------------------------

  async getRowCount(): Promise<number> {
    return this.cartTableRows.count();
  }

  async getCartRows(): Promise<CartRowInfo[]> {
    const rows = this.cartTableRows;
    const count = await rows.count();
    const result: CartRowInfo[] = [];

    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const name = (await row.locator('.product-name').textContent() ?? '').trim();
      const quantityText = (await row.locator('.quantity').textContent() ?? '0').trim();
      const cells = row.locator('.amount');
      const priceText = (await cells.nth(0).textContent() ?? '0').trim();
      const totalText = (await cells.nth(1).textContent() ?? '0').trim();

      result.push({
        name,
        quantity: parseInt(quantityText),
        price: parseInt(priceText),
        total: parseInt(totalText),
      });
    }

    return result;
  }

  async getProductRow(productName: string): Promise<CartRowInfo | undefined> {
    const rows = await this.getCartRows();
    return rows.find(r => r.name.toLowerCase().includes(productName.toLowerCase()));
  }

  // -----------------------------------------------------------------------
  // Totals
  // -----------------------------------------------------------------------

  async getTotalAmount(): Promise<number> {
    const text = (await this.totalAmountDisplay.textContent() ?? '0').trim();
    return parseInt(text);
  }

  async getDiscountPercent(): Promise<number> {
    const text = (await this.discountPercentDisplay.textContent() ?? '0%').replace('%', '').trim();
    return parseInt(text);
  }

  async getTotalAfterDiscount(): Promise<number> {
    const text = (await this.totalAfterDiscountDisplay.textContent() ?? '0').trim();
    return parseInt(text);
  }

  // -----------------------------------------------------------------------
  // Promo code
  // -----------------------------------------------------------------------

  async applyPromoCode(code: string): Promise<void> {
    await this.promoCodeInput.fill(code);
    await this.applyPromoBtn.click();
    // The promo endpoint can be slow (remote API call).
    // Wait until:
    //   - the discount % changes from "0%" (valid code), OR
    //   - an error message "Invalid code" appears in the promo wrapper
    // Whichever comes first, up to 15 seconds.
    try {
      await this.page.waitForFunction(
        () => {
          const discountEl = document.querySelector('span.discountPerc');
          const wrapperEl = document.querySelector('.promoWrapper');
          const discountChanged =
            discountEl !== null &&
            (discountEl.textContent ?? '').trim() !== '0%' &&
            (discountEl.textContent ?? '').trim() !== '';
          const errorShown =
            wrapperEl !== null &&
            (wrapperEl.textContent ?? '').includes('Invalid');
          return discountChanged || errorShown;
        },
        { timeout: 15000 }
      );
    } catch {
      // Timed out — neither condition was met; let assertions decide
    }
    await this.page.waitForTimeout(300);
  }

  async getPromoCodeInputValue(): Promise<string> {
    return this.promoCodeInput.inputValue();
  }

  // -----------------------------------------------------------------------
  // Actions
  // -----------------------------------------------------------------------

  async placeOrder(): Promise<void> {
    await this.placeOrderBtn.click();
    await this.page.waitForURL('**#/country', { timeout: 15000 });
  }

  // -----------------------------------------------------------------------
  // Assertions
  // -----------------------------------------------------------------------

  async expectDiscountApplied(): Promise<void> {
    // After applying the coupon the discount % should be > 0
    const discount = await this.getDiscountPercent();
    expect(discount).toBeGreaterThan(0);
  }

  async expectNoDiscount(): Promise<void> {
    const discount = await this.getDiscountPercent();
    expect(discount).toBe(0);
  }

  async expectTotalAfterDiscountLessThanTotal(): Promise<void> {
    const total = await this.getTotalAmount();
    const discounted = await this.getTotalAfterDiscount();
    expect(discounted).toBeLessThan(total);
  }

  async expectRowCount(count: number): Promise<void> {
    await expect(this.cartTableRows).toHaveCount(count);
  }
}
