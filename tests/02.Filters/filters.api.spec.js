import { test, expect } from '@playwright/test';
import { fetchList } from '../../Utils/tmdbClient';
import { expectApiResponse, expectAllItemsMatch, logApiResponse } from '../../Utils/testHelpers';

test.describe('Filters - API', () => {
  test('Type filter - Both Movie and TV Shows', async ({ request }) => {
    const movieResponse = await fetchList(request, '/movie/popular', { page: 1 });
    logApiResponse('Type Movie', movieResponse.response, movieResponse.body);
    expectApiResponse(movieResponse.response, movieResponse.body);
    expectAllItemsMatch(
      movieResponse.body.results || [],
      (item) => item.title && item.release_date,
      'Movie items must have title and release_date'
    );

    const tvResponse = await fetchList(request, '/tv/popular', { page: 1 });
    logApiResponse('Type TV Shows', tvResponse.response, tvResponse.body);
    expectApiResponse(tvResponse.response, tvResponse.body);
    expectAllItemsMatch(
      tvResponse.body.results || [],
      (item) => item.name && item.first_air_date,
      'TV items must have name and first_air_date'
    );
  });

  test('Genre filter - Single selection', async ({ request }) => {
    const response = await fetchList(request, '/discover/movie', {
      with_genres: 28,
      sort_by: 'popularity.desc',
      page: 1,
    });
    logApiResponse('Genre Single Action', response.response, response.body);
    expectApiResponse(response.response, response.body);
    expectAllItemsMatch(
      response.body.results || [],
      (item) => Array.isArray(item.genre_ids) && item.genre_ids.includes(28),
      'Single genre filter must include Action genre'
    );
  });

  test('Genre filter - Multiple selections', async ({ request }) => {
    const response = await fetchList(request, '/discover/movie', {
      with_genres: '28,35',
      sort_by: 'popularity.desc',
      page: 1,
    });
    logApiResponse('Genre Multiple', response.response, response.body);
    expectApiResponse(response.response, response.body);
    const hasGenre = response.body.results?.some(item => 
      Array.isArray(item.genre_ids) && 
      (item.genre_ids.includes(28) || item.genre_ids.includes(35))
    );
    expect(hasGenre, 'Multiple genre filter should return results with at least one selected genre').toBeTruthy();
  });

  test('Year filter - Single year validation', async ({ request }) => {
    const response = await fetchList(request, '/discover/movie', {
      primary_release_year: 2020,
      sort_by: 'popularity.desc',
      page: 1,
    });
    logApiResponse('Year 2020', response.response, response.body);
    expectApiResponse(response.response, response.body);
    
    const invalid = response.body.results.filter(item => {
      const date = item.release_date || '';
      if (!date) return true;
      const year = parseInt(date.substring(0, 4), 10);
      return year !== 2020;
    });
    
    expect(invalid.length, `BUG: Year filter not working - ${invalid.length} items don't match year 2020`).toBe(0);
  });

  test('Rating filter - Integer and half stars', async ({ request }) => {
    const response = await fetchList(request, '/discover/movie', {
      'vote_average.gte': 3.5,
      sort_by: 'popularity.desc',
      page: 1,
    });
    logApiResponse('Rating 4 stars', response.response, response.body);
    expectApiResponse(response.response, response.body);
    expectAllItemsMatch(
      response.body.results || [],
      (item) => typeof item.vote_average === 'number' && item.vote_average >= 3.5,
      'Items must have rating >= 3.5'
    );
  });

  test('All filters combined - Genre and Rating', async ({ request }) => {
    const response = await fetchList(request, '/discover/movie', {
      with_genres: 28,
      'vote_average.gte': 3.5,
      sort_by: 'popularity.desc',
      page: 1,
    });
    expectApiResponse(response.response, response.body);
    const invalid = response.body.results?.filter(item => {
      const hasGenre = Array.isArray(item.genre_ids) && item.genre_ids.includes(28);
      const ratingMatch = typeof item.vote_average === 'number' && item.vote_average >= 3.5;
      return !hasGenre || !ratingMatch;
    });
    expect(invalid?.length || 0, `${invalid?.length || 0} items don't match Genre and Rating filters`).toBe(0);
  });
});
