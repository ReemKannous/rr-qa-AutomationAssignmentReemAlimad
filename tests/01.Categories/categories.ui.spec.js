import { test, expect } from '@playwright/test';
import CategoriesHeader from '../../Components/CategoriesHeader';
import FilterPanel from '../../Components/FilterPanel';
import { installTmdbListener, waitForTmdbList, expectAllItemsMatch, expectApiResponse } from '../../Utils/testHelpers';
import { navigationRules } from '../../testData/navigationRules';

test.describe('Categories - UI', () => {
  test.beforeEach(async ({ page }) => {
    installTmdbListener(page);
    
    let retries = 3;
    let lastError;
    while (retries > 0) {
      try {
        await page.goto('https://tmdb-discover.surge.sh', { waitUntil: 'domcontentloaded', timeout: 30000 });
        break;
      } catch (error) {
        lastError = error;
        if (error.message.includes('ERR_NAME_NOT_RESOLVED') || error.message.includes('net::')) {
          retries--;
          if (retries > 0) {
            await page.waitForTimeout(5000);
            continue;
          }
        }
        throw error;
      }
    }
    
    if (retries === 0 && lastError) {
      throw lastError;
    }
    
    try {
      await page.waitForLoadState('networkidle', { timeout: 10000 });
    } catch {
    }
  });

  test('Click Popular category - UI displays results correctly', async ({ page }) => {
    const header = new CategoriesHeader(page);
    const rule = navigationRules.Popular;

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.openPopular();
    await page.waitForTimeout(2000);
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible({ timeout: 10000 });
    
    const cards = grid.locator('> div');
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('Click Trending category - UI displays results correctly', async ({ page }) => {
    const header = new CategoriesHeader(page);
    const rule = navigationRules.Trend;

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.openTrend();
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    
    const cards = grid.locator('> div');
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('Click Top Rated category - UI displays results correctly', async ({ page }) => {
    const header = new CategoriesHeader(page);
    const rule = navigationRules.TopRated;

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.openTopRated();
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    
    const cards = grid.locator('> div');
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('Click Newest category - UI displays results correctly', async ({ page }) => {
    const header = new CategoriesHeader(page);
    const rule = navigationRules.Newest;

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.openNewest();
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    
    const cards = grid.locator('> div');
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  const slugTests = [
    { slug: '/popular', name: 'popular' },
    { slug: '/trending', name: 'trending' },
    { slug: '/top-rated', name: 'top-rated' },
    { slug: '/newest', name: 'newest' },
  ];

  slugTests.forEach(({ slug, name }) => {
    test(`Slug ${slug} - Direct access displays content`, async ({ page }) => {
      installTmdbListener(page);
      
      let retries = 2;
      while (retries > 0) {
        try {
          await page.goto(`https://tmdb-discover.surge.sh${slug}`, { 
            waitUntil: 'domcontentloaded',
            timeout: 30000 
          });
          break;
        } catch (error) {
          if ((error.message.includes('ERR_NAME_NOT_RESOLVED') || error.message.includes('net::')) && retries > 1) {
            retries--;
            await page.waitForTimeout(2000);
            continue;
          }
          throw error;
        }
      }
      
      await page.waitForTimeout(3000);
      
      const grid = page.locator('.grid.grid-cols-3');
      const gridCount = await grid.count();
      const cards = grid.locator('> div');
      const cardCount = await cards.count();
      
      expect(gridCount > 0 && cardCount > 0, `Direct slug access to ${slug} does not display content`).toBeTruthy();
    });
  });

  test('Search partial word - UI displays matching results', async ({ page }) => {
    const header = new CategoriesHeader(page);

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.searchFor('bat');
    await page.waitForTimeout(2000);
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').toLowerCase().includes('bat')
    );
    expect(hasMatch, 'Search should return results containing "bat"').toBeTruthy();

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    const cardCount = await grid.locator('> div').count();
    expect(cardCount).toBeGreaterThan(0);
    expect(cardCount).toBe(body.results.length);
  });

  test('Search full word - UI displays matching results', async ({ page }) => {
    const header = new CategoriesHeader(page);

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.searchFor('batman');
    await page.waitForTimeout(2000);
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').toLowerCase().includes('batman')
    );
    expect(hasMatch, 'Search should return results containing "batman"').toBeTruthy();

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    const cardCount = await grid.locator('> div').count();
    expect(cardCount).toBeGreaterThan(0);
    expect(cardCount).toBe(body.results.length);
  });

  test('Search capital letters - UI displays matching results', async ({ page }) => {
    const header = new CategoriesHeader(page);

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.searchFor('BATMAN');
    await page.waitForTimeout(2000);
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').toLowerCase().includes('batman')
    );
    expect(hasMatch, 'Search should return results for uppercase query').toBeTruthy();

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    const cardCount = await grid.locator('> div').count();
    expect(cardCount).toBeGreaterThan(0);
    expect(cardCount).toBe(body.results.length);
  });

  test('Search small letters - UI displays matching results', async ({ page }) => {
    const header = new CategoriesHeader(page);

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.searchFor('batman');
    await page.waitForTimeout(2000);
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').toLowerCase().includes('batman')
    );
    expect(hasMatch, 'Search should return results for lowercase query').toBeTruthy();

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    const cardCount = await grid.locator('> div').count();
    expect(cardCount).toBeGreaterThan(0);
    expect(cardCount).toBe(body.results.length);
  });

  test('Search by numbers - UI displays matching results', async ({ page }) => {
    const header = new CategoriesHeader(page);

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await header.searchFor('2001');
    await page.waitForTimeout(2000);
    const { response, body } = await apiPromise;

    expectApiResponse(response, body);
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').includes('2001') || (item.release_date || '').includes('2001')
    );
    expect(hasMatch, 'Search should return results for numeric query').toBeTruthy();

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    const cardCount = await grid.locator('> div').count();
    expect(cardCount).toBeGreaterThan(0);
    expect(cardCount).toBe(body.results.length);
  });

  test('Filter after search - Displays filter results and clears search value', async ({ page }) => {
    const header = new CategoriesHeader(page);
    const panel = new FilterPanel(page);

    await header.searchFor('batman');
    await page.waitForTimeout(2000);
    await waitForTmdbList(page, { fresh: false });

    const searchValueBefore = await header.searchInput.inputValue();
    expect(searchValueBefore).toBe('batman');

    const filterPromise = waitForTmdbList(page, { fresh: true });
    await panel.filterByGenre('Action');
    await page.waitForTimeout(2000);
    const { response, body } = await filterPromise;

    expectApiResponse(response, body);
    const hasActionResults = body.results.some(item => 
      Array.isArray(item.genre_ids) && item.genre_ids.includes(28)
    );
    expect(hasActionResults, 'Filter should return Action genre results').toBeTruthy();

    const searchValueAfter = await header.searchInput.inputValue();
    expect(searchValueAfter, 'Search value should be cleared after filtering').toBe('');

    const grid = page.locator('.grid.grid-cols-3');
    await expect(grid).toBeVisible();
    const cardCount = await grid.locator('> div').count();
    expect(cardCount).toBeGreaterThan(0);
    expect(cardCount).toBe(body.results.length);
  });
});
