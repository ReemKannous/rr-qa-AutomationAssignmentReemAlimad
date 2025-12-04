import { test, expect } from '@playwright/test';
import { fetchList } from '../../Utils/tmdbClient';
import { expectApiResponse, expectAllItemsMatch, logApiResponse } from '../../Utils/testHelpers';
import { navigationRules } from '../../testData/navigationRules';

test.describe('Categories - API', () => {
  test('Popular category - Status 200 and rule validation', async ({ request }) => {
    const rule = navigationRules.Popular;
    const { response, body } = await fetchList(request, rule.path, { page: 1 });
    
    logApiResponse('Popular', response, body);
    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);
  });

  test('Trending category - Status 200 and rule validation', async ({ request }) => {
    const rule = navigationRules.Trend;
    const { response, body } = await fetchList(request, rule.path, { page: 1 });
    
    logApiResponse('Trending', response, body);
    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);
  });

  test('Top Rated category - Status 200 and rule validation', async ({ request }) => {
    const rule = navigationRules.TopRated;
    const { response, body } = await fetchList(request, rule.path, { page: 1 });
    
    logApiResponse('Top Rated', response, body);
    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);
  });

  test('Newest category - Status 200 and rule validation', async ({ request }) => {
    const rule = navigationRules.Newest;
    const { response, body } = await fetchList(request, rule.path, { page: 1 });
    
    logApiResponse('Newest', response, body);
    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);
  });

  test('Slug /popular - API response validation', async ({ request }) => {
    const rule = navigationRules.Popular;
    const { response, body } = await fetchList(request, rule.path, { page: 1 });
    
    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);
  });

  test('Slug /trending - API response validation', async ({ request }) => {
    const rule = navigationRules.Trend;
    const { response, body } = await fetchList(request, rule.path, { page: 1 });
    
    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);
  });

  test('Slug /top-rated - API response validation', async ({ request }) => {
    const rule = navigationRules.TopRated;
    const { response, body } = await fetchList(request, rule.path, { page: 1 });
    
    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);
  });

  test('Slug /newest - API response validation', async ({ request }) => {
    const rule = navigationRules.Newest;
    const { response, body } = await fetchList(request, rule.path, { page: 1 });
    
    expectApiResponse(response, body);
    expectAllItemsMatch(body.results || [], rule.validate, rule.description);
  });

  test('Search partial word - API returns matching results', async ({ request }) => {
    const { response, body } = await fetchList(request, '/search/movie', { query: 'bat', page: 1 });
    logApiResponse('Search partial "bat"', response, body);
    expectApiResponse(response, body);
    
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').toLowerCase().includes('bat')
    );
    expect(hasMatch, 'Search should return results containing "bat"').toBeTruthy();
  });

  test('Search full word - API returns matching results', async ({ request }) => {
    const { response, body } = await fetchList(request, '/search/movie', { query: 'batman', page: 1 });
    logApiResponse('Search full "batman"', response, body);
    expectApiResponse(response, body);
    
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').toLowerCase().includes('batman')
    );
    expect(hasMatch, 'Search should return results containing "batman"').toBeTruthy();
  });

  test('Search capital letters - API returns matching results', async ({ request }) => {
    const { response, body } = await fetchList(request, '/search/movie', { query: 'BATMAN', page: 1 });
    logApiResponse('Search uppercase "BATMAN"', response, body);
    expectApiResponse(response, body);
    
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').toLowerCase().includes('batman')
    );
    expect(hasMatch, 'Search should return results for uppercase query').toBeTruthy();
  });

  test('Search small letters - API returns matching results', async ({ request }) => {
    const { response, body } = await fetchList(request, '/search/movie', { query: 'batman', page: 1 });
    logApiResponse('Search lowercase "batman"', response, body);
    expectApiResponse(response, body);
    
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').toLowerCase().includes('batman')
    );
    expect(hasMatch, 'Search should return results for lowercase query').toBeTruthy();
  });

  test('Search by numbers - API returns matching results', async ({ request }) => {
    const { response, body } = await fetchList(request, '/search/movie', { query: '2001', page: 1 });
    logApiResponse('Search numbers "2001"', response, body);
    expectApiResponse(response, body);
    
    const hasMatch = (body.results || []).some(item => 
      (item.title || '').includes('2001') || (item.release_date || '').includes('2001')
    );
    expect(hasMatch, 'Search should return results for numeric query').toBeTruthy();
  });
});
