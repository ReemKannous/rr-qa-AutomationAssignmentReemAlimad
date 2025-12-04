import { test, expect } from '@playwright/test';
import { fetchList } from '../../Utils/tmdbClient';
import { expectApiResponse, logApiResponse } from '../../Utils/testHelpers';

test.describe('Pagination - API', () => {
  const categories = [
    { name: 'Popular', endpoint: '/movie/popular' },
    { name: 'Trending', endpoint: '/trending/movie/week' },
    { name: 'Top Rated', endpoint: '/movie/top_rated' },
    { name: 'Newest', endpoint: '/movie/now_playing' },
  ];

  categories.forEach(({ name, endpoint }) => {
    test(`${name} - First page status and response`, async ({ request }) => {
      const { response, body } = await fetchList(request, endpoint, { page: 1 });
      logApiResponse(`${name} Page 1`, response, body);
      expectApiResponse(response, body);
      expect(response.status()).toBe(200);
      expect(body.page).toBe(1);
      expect(Array.isArray(body.results)).toBeTruthy();
      expect(body.results.length).toBeGreaterThan(0);
    });


    test(`${name} - Last page status and response`, async ({ request }) => {
      const { response: resp1, body: body1 } = await fetchList(request, endpoint, { page: 1 });
      const totalPages = body1.total_pages || 100;
      
      const { response, body } = await fetchList(request, endpoint, { page: totalPages });
      logApiResponse(`${name} Last Page ${totalPages}`, response, body);
      if (response.status() === 400) {
        expect(response.status(), `${name} last page ${totalPages} should return 200, but returned 400 - BUG: API returns error for valid last page`).toBe(200);
      } else {
        expect(response.status()).toBe(200);
        expect(body.page).toBe(totalPages);
        expect(Array.isArray(body.results)).toBeTruthy();
      }
    });
  });

  test('Type Movie filter - Last page status and response', async ({ request }) => {
    const { response: resp1, body: body1 } = await fetchList(request, '/movie/popular', { page: 1 });
    const totalPages = body1.total_pages || 100;
    const { response, body } = await fetchList(request, '/movie/popular', { page: totalPages });
    if (response.status() === 400) {
      expect(response.status(), `Type Movie last page ${totalPages} should return 200, but returned 400 - BUG: API returns error for valid last page`).toBe(200);
    } else {
      expect(response.status()).toBe(200);
      expect(body.page).toBe(totalPages);
    }
  });

  test('Type TV Shows filter - Last page status and response', async ({ request }) => {
    const { response: resp1, body: body1 } = await fetchList(request, '/tv/popular', { page: 1 });
    const totalPages = body1.total_pages || 100;
    const { response, body } = await fetchList(request, '/tv/popular', { page: totalPages });
    if (response.status() === 400) {
      expect(response.status(), `Type TV Shows last page ${totalPages} should return 200, but returned 400 - BUG: API returns error for valid last page`).toBe(200);
    } else {
      expect(response.status()).toBe(200);
      expect(body.page).toBe(totalPages);
    }
  });

  test('Genre filter - First and last page status', async ({ request }) => {
    const { response: resp1, body: body1 } = await fetchList(request, '/discover/movie', {
      with_genres: 28,
      sort_by: 'popularity.desc',
      page: 1,
    });
    expectApiResponse(resp1, body1);
    expect(body1.page).toBe(1);
    expect(body1.results.every(item => Array.isArray(item.genre_ids) && item.genre_ids.includes(28))).toBeTruthy();

    const totalPages = body1.total_pages || 100;
    const { response, body } = await fetchList(request, '/discover/movie', {
      with_genres: 28,
      sort_by: 'popularity.desc',
      page: totalPages,
    });
    if (response.status() === 400) {
      expect(response.status(), `Genre filter last page ${totalPages} should return 200, but returned 400 - BUG: API returns error for valid last page`).toBe(200);
    } else {
      expect(response.status()).toBe(200);
      expect(body.page).toBe(totalPages);
    }
  });

  test('Year filter - First and last page status', async ({ request }) => {
    const { response: resp1, body: body1 } = await fetchList(request, '/discover/movie', {
      primary_release_year: 2020,
      sort_by: 'popularity.desc',
      page: 1,
    });
    expectApiResponse(resp1, body1);
    expect(body1.page).toBe(1);
    const allMatchYear = body1.results.every(item => (item.release_date || '').startsWith('2020'));
    expect(allMatchYear, 'BUG: Year filter not working correctly - results don\'t match year 2020').toBeTruthy();

    const totalPages = body1.total_pages || 100;
    const { response, body } = await fetchList(request, '/discover/movie', {
      primary_release_year: 2020,
      sort_by: 'popularity.desc',
      page: totalPages,
    });
    if (response.status() === 400) {
      expect(response.status(), `Year filter last page ${totalPages} should return 200, but returned 400 - BUG: API returns error for valid last page`).toBe(200);
    } else {
      expect(response.status()).toBe(200);
      expect(body.page).toBe(totalPages);
    }
  });

  test('Rating filter - First and last page status', async ({ request }) => {
    const { response: resp1, body: body1 } = await fetchList(request, '/discover/movie', {
      'vote_average.gte': 3.5,
      sort_by: 'popularity.desc',
      page: 1,
    });
    expectApiResponse(resp1, body1);
    expect(body1.page).toBe(1);
    expect(body1.results.every(item => typeof item.vote_average === 'number' && item.vote_average >= 3.5)).toBeTruthy();

    const totalPages = body1.total_pages || 100;
    const { response, body } = await fetchList(request, '/discover/movie', {
      'vote_average.gte': 3.5,
      sort_by: 'popularity.desc',
      page: totalPages,
    });
    if (response.status() === 400) {
      expect(response.status(), `Rating filter last page ${totalPages} should return 200, but returned 400 - BUG: API returns error for valid last page`).toBe(200);
    } else {
      expect(response.status()).toBe(200);
      expect(body.page).toBe(totalPages);
    }
  });

  test('Popular + Genre Action - First and last page status', async ({ request }) => {
    const { response: resp1, body: body1 } = await fetchList(request, '/discover/movie', {
      with_genres: 28,
      sort_by: 'popularity.desc',
      page: 1,
    });
    expectApiResponse(resp1, body1);
    expect(body1.page).toBe(1);
    expect(body1.results.every(item => Array.isArray(item.genre_ids) && item.genre_ids.includes(28))).toBeTruthy();

    const totalPages = body1.total_pages || 100;
    const { response, body } = await fetchList(request, '/discover/movie', {
      with_genres: 28,
      sort_by: 'popularity.desc',
      page: totalPages,
    });
    if (response.status() === 400) {
      expect(response.status(), `Popular+Genre last page ${totalPages} should return 200, but returned 400 - BUG: API returns error for valid last page`).toBe(200);
    } else {
      expect(response.status()).toBe(200);
      expect(body.page).toBe(totalPages);
    }
  });
});
