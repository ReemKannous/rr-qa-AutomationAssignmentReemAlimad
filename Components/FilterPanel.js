export default class FilterPanel {
  constructor(page) {
    this.page = page;
    this.typeControl = this.page.locator('p:has-text("Type")').locator('..').locator('div[class*="container"]:has(input[type="text"])').first();
    this.genreControl = this.page.locator('p:has-text("Genre")').locator('..').locator('div[class*="container"]:has(input[type="text"])').nth(1);
    this.yearControl = this.page.locator('p:has-text("Year")').locator('..').locator('div.flex div[class*="container"]:has(input[type="text"])').first();
    this.stars = this.page.getByRole('radio', { name: /★/ });
  }

  async _openDropdown(controlLocator) {
    await controlLocator.waitFor({ state: 'visible', timeout: 10000 });
    await controlLocator.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(300);

    const input = controlLocator.locator('input[type="text"]').first();
    const inputCount = await input.count();

    if (inputCount > 0) {
      try {
        await input.focus();
        await input.click({ timeout: 5000 });
      } catch {
        await controlLocator.click({ timeout: 5000 });
      }
    } else {
      await controlLocator.click({ timeout: 5000 });
    }

    await this.page.waitForTimeout(800);
    await this.page.locator('[class*="menu"]:visible').first().waitFor({ state: 'visible', timeout: 3000 });
  }

  async _selectOption(optionText) {
    await this.page.waitForTimeout(400);

    const menu = this.page.locator('[class*="menu"]:visible').first();
    const escapedText = optionText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    let option = menu.locator('[class*="option"], [role="option"]').filter({ hasText: new RegExp(escapedText, 'i') }).first();

    const count = await option.count();
    if (count === 0) {
      option = this.page.getByRole('option', { name: new RegExp(escapedText, 'i') }).first();
      const roleCount = await option.count();
      if (roleCount === 0) {
        const available = await menu.locator('[class*="option"]').allTextContents().catch(() => []);
        throw new Error(`Option "${optionText}" not found. Available: ${JSON.stringify(available.slice(0, 5))}`);
      }
    }

    await option.scrollIntoViewIfNeeded();
    await option.waitFor({ state: 'visible', timeout: 5000 });
    await option.click();
    await this.page.waitForTimeout(500);
  }

  async filterByType(type) {
    await this._openDropdown(this.typeControl);
    await this._selectOption(type);
  }

  async filterByGenre(genre) {
    await this._openDropdown(this.genreControl);
    await this._selectOption(genre);
  }

  async filterByMultipleGenres(genres) {
    for (const genre of genres) {
      await this._openDropdown(this.genreControl);
      await this._selectOption(genre);
      await this.page.waitForTimeout(500);
    }
  }

  async filterByYear(year) {
    await this._openDropdown(this.yearControl);
    await this._selectOption(String(year));
  }

  async filterByRate(starIndex) {
    const star = this.stars.nth(starIndex);
    await star.waitFor({ state: 'visible', timeout: 10000 });
    await star.scrollIntoViewIfNeeded();
    await star.click();
  }
}
