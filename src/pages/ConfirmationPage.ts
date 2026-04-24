import { Page, Locator, expect } from '@playwright/test';

/**
 * ConfirmationPage - Page Object for the order confirmation page.
 * After placing an order the site shows a "Thank you" message on #/country
 * before auto-redirecting to home.
 */
export class ConfirmationPage {
  readonly page: Page;

  readonly confirmationMessage: Locator;
  readonly redirectMessage: Locator;
  readonly brandLogo: Locator;

  constructor(page: Page) {
    this.page = page;

    this.confirmationMessage = page.locator('text=Thank you, your order has been placed successfully');
    this.redirectMessage = page.locator("text=You'll be redirected to Home page shortly");
    this.brandLogo = page.locator('.brand');
  }

  // -----------------------------------------------------------------------
  // State helpers
  // -----------------------------------------------------------------------

  async isConfirmationVisible(): Promise<boolean> {
    return this.confirmationMessage.isVisible();
  }

  async getConfirmationText(): Promise<string> {
    return (await this.confirmationMessage.textContent() ?? '').trim();
  }

  async getRedirectMessage(): Promise<string> {
    return (await this.redirectMessage.textContent() ?? '').trim();
  }

  // -----------------------------------------------------------------------
  // Assertions
  // -----------------------------------------------------------------------

  async expectOrderConfirmed(): Promise<void> {
    await expect(this.confirmationMessage).toBeVisible({ timeout: 10000 });
  }

  async expectRedirectMessageVisible(): Promise<void> {
    await expect(this.redirectMessage).toBeVisible({ timeout: 10000 });
  }

  async expectConfirmationContains(text: string): Promise<void> {
    await expect(this.confirmationMessage).toContainText(text);
  }
}
