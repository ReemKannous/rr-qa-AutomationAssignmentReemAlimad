export default class Pagination {
  constructor(page) {
    this.page = page;
    this.nextButton = page.getByRole('button', { name: /next/i })
      .or(page.locator('button:has-text("Next")'));
    this.previousButton = page.getByRole('button', { name: /previous|prev/i })
      .or(page.locator('button:has-text("Previous")'));
  }

  async goToNext() {
    await this.nextButton.click();
  }

  async goToPrevious() {
    await this.previousButton.click();
  }

  async goToPage(pageNumber) {
    const pageButton = this.page.getByRole('button', { name: String(pageNumber) })
      .or(this.page.locator(`button:has-text("${pageNumber}")`));
    await pageButton.click();
  }

  async getCurrentPage() {
    const activePage = this.page.locator('[aria-current="page"]')
      .or(this.page.locator('.active, [class*="active"]'));
    
    const count = await activePage.count();
    if (count > 0) {
      const text = await activePage.first().textContent();
      const pageNum = parseInt(text?.trim() || '0', 10);
      if (pageNum > 0) return pageNum;
    }

    const url = this.page.url();
    const pageMatch = url.match(/[?&]page=(\d+)/);
    return pageMatch ? parseInt(pageMatch[1], 10) : null;
  }

  async hasNext() {
    const count = await this.nextButton.count();
    if (count === 0) return false;
    const isDisabled = await this.nextButton.isDisabled().catch(() => false);
    const isVisible = await this.nextButton.isVisible().catch(() => false);
    return !isDisabled && isVisible;
  }

  async hasPrevious() {
    const count = await this.previousButton.count();
    if (count === 0) return false;
    const isDisabled = await this.previousButton.isDisabled().catch(() => false);
    const isVisible = await this.previousButton.isVisible().catch(() => false);
    return !isDisabled && isVisible;
  }

  async waitForPagination() {
    await Promise.race([
      this.nextButton.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {}),
      this.page.locator('button:has-text(/^\\d+$/)').first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {}),
    ]);
  }
}
