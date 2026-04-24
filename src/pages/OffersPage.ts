import { Page, Locator, expect } from '@playwright/test';

/**
 * OffersPage - Page Object for the Top Deals / Offers page (#/offers)
 * Covers the paginated table of veg/fruit prices and the delivery date picker.
 */
export class OffersPage {
  readonly page: Page;

  readonly pageSizeSelect: Locator;
  readonly searchField: Locator;
  readonly offersTable: Locator;
  readonly tableRows: Locator;
  readonly tableHeaders: Locator;
  readonly paginationLinks: Locator;
  readonly deliveryDateInput: Locator;
  readonly clickMeBtn: Locator;
  readonly brandLogo: Locator;
  readonly backToHomeLink: Locator;

  constructor(page: Page) {
    this.page = page;

    this.pageSizeSelect = page.locator('#page-menu');
    this.searchField = page.locator('#search-field');
    this.offersTable = page.locator('table.table-bordered');
    this.tableRows = page.locator('table.table-bordered tbody tr');
    this.tableHeaders = page.locator('table.table-bordered thead th');
    this.paginationLinks = page.locator('ul.pagination li a, .pagination a');
    this.deliveryDateInput = page.locator('input[type="date"]');
    this.clickMeBtn = page.locator('button', { hasText: 'Click me' });
    this.brandLogo = page.locator('.brand');
    this.backToHomeLink = page.locator('a[href="/seleniumPractise/"], .brand');
  }

  async navigate(): Promise<void> {
    await this.page.goto('https://rahulshettyacademy.com/seleniumPractise/#/offers', { waitUntil: 'domcontentloaded' });
    await this.page.waitForSelector('table.table-bordered', { timeout: 15000 });
  }

  async waitForLoad(): Promise<void> {
    await this.page.waitForSelector('table.table-bordered', { timeout: 15000 });
  }

  // -----------------------------------------------------------------------
  // Table helpers
  // -----------------------------------------------------------------------

  async getRowCount(): Promise<number> {
    return this.tableRows.count();
  }

  async getColumnHeaders(): Promise<string[]> {
    const headers = await this.tableHeaders.allTextContents();
    return headers.map(h => h.trim()).filter(h => h.length > 0);
  }

  async getRowData(): Promise<Array<{ name: string; price: string; discountPrice: string }>> {
    const count = await this.tableRows.count();
    const rows = [];
    for (let i = 0; i < count; i++) {
      const row = this.tableRows.nth(i);
      const cells = row.locator('td');
      const cellCount = await cells.count();
      if (cellCount >= 3) {
        rows.push({
          name: ((await cells.nth(0).textContent()) ?? '').trim(),
          price: ((await cells.nth(1).textContent()) ?? '').trim(),
          discountPrice: ((await cells.nth(2).textContent()) ?? '').trim(),
        });
      }
    }
    return rows;
  }

  // -----------------------------------------------------------------------
  // Page size / pagination
  // -----------------------------------------------------------------------

  async setPageSize(size: '5' | '10' | '20'): Promise<void> {
    await this.pageSizeSelect.selectOption(size);
    await this.page.waitForTimeout(600);
  }

  async getPageSize(): Promise<string> {
    return this.pageSizeSelect.inputValue();
  }

  // -----------------------------------------------------------------------
  // Search
  // -----------------------------------------------------------------------

  async searchInTable(term: string): Promise<void> {
    await this.searchField.fill(term);
    await this.page.waitForTimeout(600);
  }

  async clearTableSearch(): Promise<void> {
    await this.searchField.clear();
    await this.page.waitForTimeout(600);
  }

  // -----------------------------------------------------------------------
  // Assertions
  // -----------------------------------------------------------------------

  async expectOnOffersPage(): Promise<void> {
    await expect(this.page).toHaveURL(/.*\/offers/);
    await expect(this.offersTable).toBeVisible();
  }

  async expectRowCountToBe(count: number): Promise<void> {
    await expect(this.tableRows).toHaveCount(count);
  }

  async expectRowCountAtMost(max: number): Promise<void> {
    const actual = await this.getRowCount();
    expect(actual).toBeLessThanOrEqual(max);
  }
}
