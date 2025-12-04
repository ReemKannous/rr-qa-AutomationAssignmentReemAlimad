export default class ResultsGrid {
    constructor(page) {
      this.page = page;
      this.grid = page.locator('.grid.grid-cols-3');
      this.cards = this.grid.locator('> div');
      this.posters = this.grid.locator('img');
      this.titles = this.grid.locator('p.text-blue-500.font-bold');
    }
  
    async waitForLoaded() {
      await this.grid.waitFor({ state: 'visible' });
    }
  
    async countCards() {
      return await this.cards.count();
    }
  
    async getTitles() {
      const titles = await this.titles.allTextContents();
      return titles.map(t => t.trim());
    }
  
    async postersLoadedCount() {
      return await this.posters.evaluateAll(nodes =>
        nodes.filter(n => n.complete && n.naturalWidth > 0).length
      );
    }
  
    async waitForPosters(minImages = 1, timeout = 15000) {
      await this.posters.first().waitFor({ state: 'visible', timeout });
  
      await this.posters.first().scrollIntoViewIfNeeded();
  
      const start = Date.now();
      let loaded = 0;
  
      while (Date.now() - start < timeout) {
        loaded = await this.postersLoadedCount();
        if (loaded >= minImages) break;
        await this.page.waitForTimeout(300);
      }
  
      return loaded;
    }
  }
  