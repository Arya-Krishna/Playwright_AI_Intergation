import { Page, Locator, expect } from '@playwright/test';

export interface ProductInfo {
  name: string;
  price: number;
  index: number;
}

/**
 * HomePage - Page Object for https://rahulshettyacademy.com/seleniumPractise/
 * Covers the product listing, search, quantity controls, and cart summary header.
 */
export class HomePage {
  readonly page: Page;

  // Header selectors
  readonly brandLogo: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly cartIcon: Locator;
  readonly cartCountBadge: Locator;
  readonly cartItemsHeader: Locator;
  readonly cartPriceHeader: Locator;
  readonly topDealsLink: Locator;
  readonly flightBookingLink: Locator;

  // Product grid
  readonly productCards: Locator;

  // Cart preview panel
  readonly cartPreview: Locator;
  readonly cartItemsList: Locator;
  readonly proceedToCheckoutBtn: Locator;
  readonly emptyCartMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    // Header
    this.brandLogo = page.locator('.brand');
    this.searchInput = page.locator('input.search-keyword');
    this.searchButton = page.locator('button.search-button');
    this.cartIcon = page.locator('a.cart-icon');
    this.cartCountBadge = page.locator('span.cart-count');
    this.cartItemsHeader = page.locator('.cart-info table tr:first-child td:last-child strong');
    this.cartPriceHeader = page.locator('.cart-info table tr:last-child td:last-child strong');
    this.topDealsLink = page.locator('a.cart-header-navlink[href*="offers"]');
    this.flightBookingLink = page.locator('a.cart-header-navlink[href*="dropdowns"]');

    // Products — scoped to the main grid to exclude the cart's .product elements
    this.productCards = page.locator('.products-wrapper .product');

    // Cart preview
    this.cartPreview = page.locator('.cart-preview');
    this.cartItemsList = page.locator('.cart-preview ul.cart-items');
    this.proceedToCheckoutBtn = page.locator('.cart-preview .action-block button');
    this.emptyCartMessage = page.locator('.cart-preview .empty-cart');
  }

  async navigate(): Promise<void> {
    await this.page.goto('https://rahulshettyacademy.com/seleniumPractise/', { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector('.product', { timeout: 15000 });
  }

  // -----------------------------------------------------------------------
  // Search helpers
  // -----------------------------------------------------------------------

  async searchProduct(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
    await this.page.waitForTimeout(800);
  }

  async clearSearch(): Promise<void> {
    await this.searchInput.clear();
    await this.searchButton.click();
    await this.page.waitForTimeout(800);
  }

  async getSearchInputValue(): Promise<string> {
    return this.searchInput.inputValue();
  }

  // -----------------------------------------------------------------------
  // Product helpers
  // -----------------------------------------------------------------------

  async getProductCount(): Promise<number> {
    return this.productCards.count();
  }

  async getProductNames(): Promise<string[]> {
    return this.productCards.locator('.product-name').allTextContents();
  }

  async getProductByName(name: string): Promise<Locator> {
    return this.productCards.filter({ hasText: name });
  }

  async getProductInfo(index: number): Promise<ProductInfo> {
    const card = this.productCards.nth(index);
    const name = await card.locator('.product-name').textContent() ?? '';
    const priceText = await card.locator('.product-price').textContent() ?? '0';
    return { name: name.trim(), price: parseInt(priceText.trim()), index };
  }

  async getAllProductInfo(): Promise<ProductInfo[]> {
    const count = await this.getProductCount();
    const results: ProductInfo[] = [];
    for (let i = 0; i < count; i++) {
      results.push(await this.getProductInfo(i));
    }
    return results;
  }

  // -----------------------------------------------------------------------
  // Quantity helpers (stepper on product card)
  // -----------------------------------------------------------------------

  async getProductQuantity(index: number): Promise<number> {
    const card = this.productCards.nth(index);
    const value = await card.locator('input.quantity').inputValue();
    return parseInt(value);
  }

  async incrementProductQuantity(index: number): Promise<void> {
    const card = this.productCards.nth(index);
    await card.locator('a.increment').click();
    await this.page.waitForTimeout(300);
  }

  async decrementProductQuantity(index: number): Promise<void> {
    const card = this.productCards.nth(index);
    await card.locator('a.decrement').click();
    await this.page.waitForTimeout(300);
  }

  async setProductQuantity(index: number, quantity: number): Promise<void> {
    const card = this.productCards.nth(index);
    const input = card.locator('input.quantity');
    await input.fill(String(quantity));
  }

  // -----------------------------------------------------------------------
  // Add to cart helpers
  // -----------------------------------------------------------------------

  async addProductToCart(index: number): Promise<void> {
    const card = this.productCards.nth(index);
    await card.locator('button').click();
    await this.page.waitForTimeout(500);
  }

  async addProductToCartByName(name: string): Promise<void> {
    const card = this.productCards.filter({ hasText: name });
    await card.locator('button').click();
    await this.page.waitForTimeout(500);
  }

  // -----------------------------------------------------------------------
  // Cart header info (always visible, does not require opening preview)
  // -----------------------------------------------------------------------

  async getCartItemCount(): Promise<number> {
    const text = await this.cartItemsHeader.textContent() ?? '0';
    return parseInt(text.trim());
  }

  async getCartTotalPrice(): Promise<number> {
    const text = await this.cartPriceHeader.textContent() ?? '0';
    return parseInt(text.trim());
  }

  async getCartBadgeCount(): Promise<number> {
    const text = await this.cartCountBadge.textContent() ?? '0';
    return parseInt(text.trim());
  }

  // -----------------------------------------------------------------------
  // Cart preview panel
  // -----------------------------------------------------------------------

  async openCartPreview(): Promise<void> {
    await this.cartIcon.click();
    await this.page.waitForTimeout(600);
  }

  async isCartPreviewVisible(): Promise<boolean> {
    return this.cartPreview.isVisible();
  }

  async getCartPreviewItemCount(): Promise<number> {
    return this.cartItemsList.locator('li.cart-item').count();
  }

  async getCartPreviewItemNames(): Promise<string[]> {
    return this.cartItemsList.locator('.product-name').allTextContents();
  }

  async getCartPreviewItemAmounts(): Promise<number[]> {
    const texts = await this.cartItemsList.locator('.amount').allTextContents();
    return texts.map(t => parseInt(t.trim()));
  }

  async removeCartPreviewItem(productName: string): Promise<void> {
    const item = this.cartItemsList.locator('li.cart-item').filter({ hasText: productName });
    await item.locator('a.product-remove').click();
    await this.page.waitForTimeout(600);
  }

  async isCartEmpty(): Promise<boolean> {
    const emptyVisible = await this.emptyCartMessage.isVisible();
    return emptyVisible;
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutBtn.click();
    await this.page.waitForTimeout(1500);
  }

  // -----------------------------------------------------------------------
  // Navigation
  // -----------------------------------------------------------------------

  async goToTopDeals(): Promise<void> {
    await this.topDealsLink.click();
    await this.page.waitForTimeout(1500);
  }

  async getHeaderBrandText(): Promise<string> {
    return (await this.brandLogo.textContent()) ?? '';
  }

  // -----------------------------------------------------------------------
  // Assertions / expectations
  // -----------------------------------------------------------------------

  async expectPageTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }

  async expectProductVisible(name: string): Promise<void> {
    await expect(this.productCards.filter({ hasText: name })).toBeVisible();
  }

  async expectSearchInputToContain(value: string): Promise<void> {
    await expect(this.searchInput).toHaveValue(value);
  }
}
