import { test, expect } from '@playwright/test';
import FilterPanel from '../../Components/FilterPanel';
import { installTmdbListener, waitForTmdbList, expectApiResponse } from '../../Utils/testHelpers';

test.describe('Filters - UI', () => {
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

  test('Type filter - Both Movie and TV Shows', async ({ page }) => {
    const panel = new FilterPanel(page);

    const moviePromise = waitForTmdbList(page, { fresh: true });
    await panel.filterByType('Movie');
    const movieData = await moviePromise;
    expectApiResponse(movieData.response, movieData.body);
    const movieResults = movieData.body.results || [];
    const movieInvalid = movieResults.filter(item => !item.title || !item.release_date);
    expect(movieInvalid.length, `${movieInvalid.length} items don't match Movie type`).toBe(0);

    await page.waitForTimeout(2000);

    const tvPromise = waitForTmdbList(page, { fresh: true });
    await panel.filterByType('TV Shows');
    const tvData = await tvPromise;
    expectApiResponse(tvData.response, tvData.body);
    const tvResults = tvData.body.results || [];
    const tvInvalid = tvResults.filter(item => !item.name || !item.first_air_date);
    expect(tvInvalid.length, `${tvInvalid.length} items don't match TV Shows type`).toBe(0);
  });

  test('Genre filter - Single selection', async ({ page }) => {
    const panel = new FilterPanel(page);

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await panel.filterByGenre('Action');
    const { response, body } = await apiPromise;
    expectApiResponse(response, body);
    const invalid = body.results.filter(item => 
      !Array.isArray(item.genre_ids) || !item.genre_ids.includes(28)
    );
    expect(invalid.length, `${invalid.length} items don't have Action genre`).toBe(0);
  });

  test('Year filter - Validation', async ({ page }) => {
    const panel = new FilterPanel(page);

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await panel.filterByYear('2019');
    const { response, body } = await apiPromise;
    expectApiResponse(response, body);
    const invalid = body.results.filter(item => {
      const date = item.release_date || item.first_air_date || '';
      if (!date) return true;
      const year = parseInt(date.substring(0, 4), 10);
      return year !== 2019;
    });
    expect(invalid.length, `${invalid.length} items don't match year 2019`).toBe(0);
  });

  test('Rating filter - Validation', async ({ page }) => {
    const panel = new FilterPanel(page);

    const apiPromise = waitForTmdbList(page, { fresh: true });
    await panel.filterByRate(4);
    const { response, body } = await apiPromise;
    expectApiResponse(response, body);
    const invalid = body.results.filter(item => 
      typeof item.vote_average !== 'number' || item.vote_average < 3.5
    );
    expect(invalid.length, `${invalid.length} items don't meet 4 star rating`).toBe(0);
  });

  test('All filters combined - Type, Genre and Rating', async ({ page }) => {
    const panel = new FilterPanel(page);

    await panel.filterByType('Movie');
    await page.waitForTimeout(1000);
    await panel.filterByGenre('Action');
    await page.waitForTimeout(1000);
    const apiPromise = waitForTmdbList(page, { fresh: true });
    await panel.filterByRate(4);
    const { response, body } = await apiPromise;
    expectApiResponse(response, body);
    const invalid = body.results.filter(item => {
      const isMovie = item.title && item.release_date;
      const hasGenre = Array.isArray(item.genre_ids) && item.genre_ids.includes(28);
      const ratingMatch = typeof item.vote_average === 'number' && item.vote_average >= 3.5;
      return !isMovie || !hasGenre || !ratingMatch;
    });
    expect(invalid.length, `${invalid.length} items don't match Type, Genre and Rating filters`).toBe(0);
  });
});
