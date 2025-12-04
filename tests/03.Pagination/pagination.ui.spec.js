import { test, expect } from '@playwright/test';
import CategoriesHeader from '../../Components/CategoriesHeader';
import Pagination from '../../Components/Pagination';
import FilterPanel from '../../Components/FilterPanel';
import { installTmdbListener, waitForTmdbList, expectApiResponse } from '../../Utils/testHelpers';

test.describe('Pagination - UI', () => {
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

  const categories = [
    { name: 'Popular', action: (header) => header.openPopular() },
    { name: 'Trending', action: (header) => header.openTrend() },
    { name: 'Top Rated', action: (header) => header.openTopRated() },
    { name: 'Newest', action: (header) => header.openNewest() },
  ];

  categories.forEach(({ name, action }) => {
    test(`${name} - First page UI matches API`, async ({ page }) => {
      const header = new CategoriesHeader(page);
      const pagination = new Pagination(page);

      await action(header);
      await page.waitForTimeout(2000);
      await waitForTmdbList(page, { fresh: false });
      await pagination.waitForPagination();

      const { response, body } = await waitForTmdbList(page, { fresh: false });
      expectApiResponse(response, body);
      expect(response.status()).toBe(200);
      expect(body.page).toBe(1);

      const cardCount = await page.locator('.grid.grid-cols-3 > div').count();
      expect(cardCount).toBeGreaterThan(0);
      expect(cardCount).toBe(body.results.length);
    });

    test(`${name} - Next and previous buttons UI matches API`, async ({ page }) => {
      const header = new CategoriesHeader(page);
      const pagination = new Pagination(page);

      await action(header);
      await page.waitForTimeout(2000);
      await waitForTmdbList(page, { fresh: false });
      await pagination.waitForPagination();

      const hasNext = await pagination.hasNext();
      if (!hasNext) {
        test.skip('Next button not available');
        return;
      }

      const nextPromise = waitForTmdbList(page, { fresh: true });
      await pagination.goToNext();
      await page.waitForTimeout(2000);
      const nextData = await nextPromise;
      expectApiResponse(nextData.response, nextData.body);
      expect(nextData.body.page).toBe(2);

      const hasPrev = await pagination.hasPrevious();
      if (!hasPrev) {
        test.skip('Previous button not available');
        return;
      }

      const prevPromise = waitForTmdbList(page, { fresh: true });
      await pagination.goToPrevious();
      await page.waitForTimeout(2000);
      const prevData = await prevPromise;
      expectApiResponse(prevData.response, prevData.body);
      expect(prevData.body.page).toBe(1);
    });

    test(`${name} - Last page UI matches API`, async ({ page }) => {
      const header = new CategoriesHeader(page);
      const pagination = new Pagination(page);

      await action(header);
      await page.waitForTimeout(2000);
      await waitForTmdbList(page, { fresh: false });
      await pagination.waitForPagination();

      let pageData = await waitForTmdbList(page, { fresh: false });
      const totalPages = pageData.body.total_pages || 999;

      if (totalPages > 50) {
        test.skip('Too many pages to test last page');
        return;
      }

      for (let i = 1; i < totalPages; i++) {
        const hasNext = await pagination.hasNext();
        if (!hasNext) break;

        await pagination.goToNext();
        await page.waitForTimeout(1500);
      }

      const lastPageData = await waitForTmdbList(page, { fresh: false });
      expectApiResponse(lastPageData.response, lastPageData.body);
      expect(lastPageData.response.status()).toBe(200);
      expect(lastPageData.body.page).toBe(totalPages);

      const cardCount = await page.locator('.grid.grid-cols-3 > div').count();
      expect(cardCount).toBe(lastPageData.body.results.length);

      const hasNextOnLastPage = await pagination.hasNext();
      expect(hasNextOnLastPage).toBeFalsy();
    });
  });


  test('Genre Action filter - First and last page UI matches API', async ({ page }) => {
    const panel = new FilterPanel(page);
    const pagination = new Pagination(page);

    await panel.filterByGenre('Action');
    await page.waitForTimeout(2000);
    await waitForTmdbList(page, { fresh: false });
    await pagination.waitForPagination();

    const firstPageData = await waitForTmdbList(page, { fresh: false });
    expectApiResponse(firstPageData.response, firstPageData.body);
    expect(firstPageData.body.page).toBe(1);
    expect(firstPageData.body.results.every(item => Array.isArray(item.genre_ids) && item.genre_ids.includes(28))).toBeTruthy();

    let pageData = await waitForTmdbList(page, { fresh: false });
    const totalPages = pageData.body.total_pages || 999;

    if (totalPages > 50) {
      test.skip('Too many pages to test last page');
      return;
    }

    for (let i = 1; i < totalPages; i++) {
      const hasNext = await pagination.hasNext();
      if (!hasNext) break;
      await pagination.goToNext();
      await page.waitForTimeout(1500);
    }

    const lastPageData = await waitForTmdbList(page, { fresh: false });
    expectApiResponse(lastPageData.response, lastPageData.body);
    expect(lastPageData.body.page).toBe(totalPages);
  });

  test('Year 2020 filter - First page UI matches API', async ({ page }) => {
    const panel = new FilterPanel(page);
    const pagination = new Pagination(page);

    await panel.filterByYear('2020');
    await page.waitForTimeout(2000);
    await waitForTmdbList(page, { fresh: false });
    await pagination.waitForPagination();

    const { response, body } = await waitForTmdbList(page, { fresh: false });
    expectApiResponse(response, body);
    expect(body.page).toBe(1);
    const allMatchYear = body.results.every(item => (item.release_date || '').startsWith('2020'));
    expect(allMatchYear, 'BUG: Year filter not working correctly - results don\'t match year 2020').toBeTruthy();

    const cardCount = await page.locator('.grid.grid-cols-3 > div').count();
    expect(cardCount).toBe(body.results.length);
  });

  test('Rating 3 stars filter - First page UI matches API', async ({ page }) => {
    const panel = new FilterPanel(page);
    const pagination = new Pagination(page);

    await panel.filterByRate(3);
    await page.waitForTimeout(2000);
    await waitForTmdbList(page, { fresh: false });
    await pagination.waitForPagination();

    const { response, body } = await waitForTmdbList(page, { fresh: false });
    expectApiResponse(response, body);
    expect(body.page).toBe(1);
    expect(body.results.every(item => typeof item.vote_average === 'number' && item.vote_average >= 2.5)).toBeTruthy();

    const cardCount = await page.locator('.grid.grid-cols-3 > div').count();
    expect(cardCount).toBe(body.results.length);
  });

  test('Popular + Genre Action - First page UI matches API', async ({ page }) => {
    const header = new CategoriesHeader(page);
    const panel = new FilterPanel(page);
    const pagination = new Pagination(page);

    await header.openPopular();
    await page.waitForTimeout(1000);
    await panel.filterByGenre('Action');
    await page.waitForTimeout(2000);
    await waitForTmdbList(page, { fresh: false });
    await pagination.waitForPagination();

    const { response, body } = await waitForTmdbList(page, { fresh: false });
    expectApiResponse(response, body);
    expect(body.page).toBe(1);
    expect(body.results.every(item => Array.isArray(item.genre_ids) && item.genre_ids.includes(28))).toBeTruthy();

    const cardCount = await page.locator('.grid.grid-cols-3 > div').count();
    expect(cardCount).toBe(body.results.length);
  });
});
