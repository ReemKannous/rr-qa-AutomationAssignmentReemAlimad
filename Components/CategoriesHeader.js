export default class CategoriesHeader {
  constructor(page) {
    this.page = page;

    this.popularNav = page.getByRole('link', { name: /popular/i });
    this.trendNav = page.getByRole('link', { name: /trend/i });
    this.newestNav = page.getByRole('link', { name: /newest/i });
    this.topRatedNav = page.getByRole('link', { name: /top rated/i });

    this.searchInput = page.getByRole('textbox', { name: /search/i })
      .or(page.locator('input[name="search"]'));
  }

  async openPopular() { await this.popularNav.click(); }
  async openTrend() { await this.trendNav.click(); }
  async openNewest() { await this.newestNav.click(); }
  async openTopRated() { await this.topRatedNav.click(); }

  async searchFor(text) {
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }
}
