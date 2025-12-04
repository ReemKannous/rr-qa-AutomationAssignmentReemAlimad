export const searchTestData = [
  { query: 'zootopia', description: 'Valid movie', shouldFind: true },
  { query: 'batman', description: 'Popular movie', shouldFind: true },
  { query: 'ZOOTOPIA', description: 'Uppercase', shouldFind: true },
  { query: 'xyz123nonexistent', description: 'Non-existent', shouldFind: false },
  { query: 'the avengers', description: 'Multiple words', shouldFind: true },
  { query: '123', description: 'Numbers only', shouldFind: false },
  { query: 'a', description: 'Single character', shouldFind: false },
];
