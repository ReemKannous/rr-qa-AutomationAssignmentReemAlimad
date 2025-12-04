import { expect } from '@playwright/test';

export const UI = {
  grid: (page) => page.locator('.grid.grid-cols-3'),
  cards: (page) => UI.grid(page).locator('> div'),
  posters: (page) => UI.grid(page).locator('img'),
  titles: (page) => UI.grid(page).locator('p.text-blue-500.font-bold'),
};

export function installTmdbListener(page) {
  page.__lastTmdbList = null;

  page.on('response', async (response) => {
    const url = response.url();
    if (!url.includes('api.themoviedb.org/3')) return;
    if (response.request().method() !== 'GET') return;

    try {
      const body = await response.json();
      if (body && Array.isArray(body.results) && typeof body.page === 'number') {
        page.__lastTmdbList = { response, body };
      }
    } catch {
    }
  });
}

export async function waitForTmdbList(page, { fresh = true, timeout = 30000 } = {}) {
  if (!fresh && page.__lastTmdbList) {
    return page.__lastTmdbList;
  }

  page.__lastTmdbList = null;
  const startTime = Date.now();
  
  while (Date.now() - startTime < timeout) {
    try {
      const response = await page.waitForResponse(
        (r) => r.url().includes('api.themoviedb.org/3') && r.request().method() === 'GET',
        { timeout: Math.max(1000, timeout - (Date.now() - startTime)) }
      );

      const body = await response.json();
      
      if (body && Array.isArray(body.results) && typeof body.page === 'number') {
        page.__lastTmdbList = { response, body };
        return { response, body };
      }
    } catch {
      continue;
    }
  }

  throw new Error(`Timeout: No TMDB list response received after ${timeout}ms`);
}

export function expectApiResponse(response, body) {
  expect(response.status()).toBe(200);
  expect(body).toBeTruthy();
  expect(typeof body.page).toBe('number');
  expect(body.page).toBeGreaterThanOrEqual(1);
  expect(Array.isArray(body.results)).toBeTruthy();
}

export function expectAllItemsMatch(results, predicate, errorMessage) {
  if (!results || results.length === 0) return;
  
  for (const item of results) {
    expect(predicate(item), errorMessage).toBeTruthy();
  }
}

export function logApiResponse(label, response, body) {
  const sampleTitles = (body.results || [])
    .map((item) => item.title || item.name)
    .filter(Boolean)
    .slice(0, 3);

  console.log(`\n===== API Response: ${label} =====`);
  console.log(`URL: ${response.url()}`);
  console.log(`Status: ${response.status()}`);
  console.log(`Page: ${body.page}, Results: ${body.results?.length || 0}`);
  console.log(`Sample titles: ${JSON.stringify(sampleTitles)}`);
  console.log('====================================\n');
}

export async function expectCardsRendered(page, minCards = 1) {
  const grid = UI.grid(page);
  await expect(grid).toBeVisible();

  const cards = UI.cards(page);
  const cardCount = await cards.count();
  
  if (cardCount === 0) return 0;

  await expect(cards.first()).toBeVisible();
  expect(cardCount).toBeGreaterThanOrEqual(minCards);
  
  return cardCount;
}

export async function expectPostersLoaded(page, minImages = 1, timeout = 15000) {
  const images = UI.posters(page);
  const imageCount = await images.count();
  
  if (imageCount === 0) return;

  await expect(images.first()).toBeVisible({ timeout });
  await images.first().scrollIntoViewIfNeeded();

  const startTime = Date.now();
  let loadedCount = 0;

  while (Date.now() - startTime < timeout) {
    loadedCount = await images.evaluateAll((imgNodes) =>
      imgNodes.filter((node) => node.complete && node.naturalWidth > 0).length
    );

    if (loadedCount >= minImages) break;
    await page.waitForTimeout(300);
  }

  expect(loadedCount).toBeGreaterThanOrEqual(minImages);
}

export async function expectUiMatchesApiTitles(page, apiBody, count = 5) {
  const apiTitles = (apiBody.results || [])
    .map((item) => item.title || item.name)
    .filter(Boolean)
    .slice(0, count);

  const uiTitles = await UI.titles(page).allTextContents();
  const uiTopTitles = uiTitles.map((title) => title.trim()).slice(0, count);

  for (const apiTitle of apiTitles) {
    expect(uiTopTitles).toContain(apiTitle);
  }
}

export async function runFullTest({
  page,
  triggerAction,
  waitForApi,
  validateCommonField,
  ui = { minCards: 1, minImages: 3, titleCount: 5 },
}) {
  const apiPromise = waitForApi();
  await triggerAction();
  const { response, body } = await apiPromise;

  expectApiResponse(response, body);

  if (validateCommonField && body.results) {
    validateCommonField(body.results);
  }

  const cardCount = await expectCardsRendered(page, ui.minCards);
  if (cardCount > 0) {
    await expectPostersLoaded(page, Math.min(ui.minImages, cardCount));
    await expectUiMatchesApiTitles(page, body, Math.min(ui.titleCount, cardCount));
  }

  return { response, body };
}
