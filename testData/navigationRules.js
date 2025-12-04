export const navigationRules = {
  Popular: {
    path: '/movie/popular',
    validate: (item) => item.title && typeof item.popularity === 'number',
    description: 'Popular items must have title and popularity score',
  },
  
  Trend: {
    path: '/trending/movie/week',
    validate: (item) => item.media_type && (item.title || item.name),
    description: 'Trend items must have media_type and title/name',
  },
  
  Newest: {
    path: '/movie/now_playing',
    validate: (item) => item.title && item.release_date,
    description: 'Newest items must have title and release_date',
  },
  
  TopRated: {
    path: '/movie/top_rated',
    validate: (item) => item.title && typeof item.vote_average === 'number',
    description: 'Top rated items must have title and vote_average',
  },
};
