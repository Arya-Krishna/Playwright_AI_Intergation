import { Page, Locator, expect } from '@playwright/test';

/**
 * CountryPage - Page Object for the country selection / final checkout page (#/country)
 * Covers the country dropdown, terms checkbox, and Proceed button.
 */
export class CountryPage {
  readonly page: Page;

  readonly pageHeading: Locator;
  readonly countrySelect: Locator;
  readonly agreeCheckbox: Locator;
  readonly proceedBtn: Locator;
  readonly brandLogo: Locator;

  constructor(page: Page) {
    this.page = page;

    this.pageHeading = page.locator('label', { hasText: 'Choose Country' });
    this.countrySelect = page.locator('select');
    this.agreeCheckbox = page.locator('input.chkAgree');
    this.proceedBtn = page.locator('button', { hasText: 'Proceed' });
    this.brandLogo = page.locator('.brand');
  }

  async waitForLoad(): Promise<void> {
    await this.page.waitForSelector('select', { timeout: 15000 });
    await this.page.waitForSelector('input.chkAgree', { timeout: 15000 });
  }

  // -----------------------------------------------------------------------
  // Country selection
  // -----------------------------------------------------------------------

  async selectCountry(country: string): Promise<void> {
    await this.countrySelect.selectOption(country);
  }

  async getSelectedCountry(): Promise<string> {
    return this.countrySelect.inputValue();
  }

  async getAvailableCountries(): Promise<string[]> {
    const options = await this.countrySelect.locator('option').allTextContents();
    return options.filter(o => o.trim() !== 'Select');
  }

  // -----------------------------------------------------------------------
  // Agreement checkbox
  // -----------------------------------------------------------------------

  async checkAgreement(): Promise<void> {
    await this.agreeCheckbox.check();
  }

  async uncheckAgreement(): Promise<void> {
    await this.agreeCheckbox.uncheck();
  }

  async isAgreementChecked(): Promise<boolean> {
    return this.agreeCheckbox.isChecked();
  }

  // -----------------------------------------------------------------------
  // Proceed / submit
  // -----------------------------------------------------------------------

  async clickProceed(): Promise<void> {
    await this.proceedBtn.click();
    await this.page.waitForTimeout(2000);
  }

  async completeCheckout(country: string = 'India'): Promise<void> {
    await this.waitForLoad();
    await this.selectCountry(country);
    await this.checkAgreement();
    await this.clickProceed();
  }

  // -----------------------------------------------------------------------
  // Assertions
  // -----------------------------------------------------------------------

  async expectOnCountryPage(): Promise<void> {
    await expect(this.page).toHaveURL(/.*country/);
    await expect(this.pageHeading).toBeVisible();
  }

  async expectCountrySelected(country: string): Promise<void> {
    await expect(this.countrySelect).toHaveValue(country);
  }

  async expectAgreementChecked(): Promise<void> {
    await expect(this.agreeCheckbox).toBeChecked();
  }

  async expectProceedButtonVisible(): Promise<void> {
    await expect(this.proceedBtn).toBeVisible();
  }
}
