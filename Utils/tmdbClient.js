const API_BASE = 'https://api.themoviedb.org/3';
const API_KEY = process.env.TMDB_KEY || 'add494e96808c55b3ee7f940c9d5e5b6';

export async function fetchList(request, path, params = {}) {
  const url = new URL(API_BASE + path);
  url.searchParams.set('api_key', API_KEY);

  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const response = await request.get(url.toString());
  const body = await response.json();

  return { response, body, url: url.toString() };
}

export default { fetchList };
