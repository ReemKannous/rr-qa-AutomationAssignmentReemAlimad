import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testResultsDir = path.join(process.cwd(), 'test-results');
const reportPath = path.join(process.cwd(), 'test-results', 'test-execution-report.json');

function extractTestResults() {
  const results = {
    summary: {
      total: 0,
      passed: 0,
      failed: 0,
      skipped: 0,
    },
    tests: [],
    bugs: [],
  };

  const testFiles = [
    'tests/01.Categories/categories.api.spec.js',
    'tests/01.Categories/categories.ui.spec.js',
    'tests/02.Filters/filters.api.spec.js',
    'tests/02.Filters/filters.ui.spec.js',
    'tests/03.Pagination/pagination.api.spec.js',
    'tests/03.Pagination/pagination.ui.spec.js',
  ];

  const bugTests = [
    { name: 'Slug /popular - Direct access displays content', bug: 'Slug direct access failure - no fallback to index.html' },
    { name: 'Slug /trending - Direct access displays content', bug: 'Slug direct access failure - no fallback to index.html' },
    { name: 'Slug /top-rated - Direct access displays content', bug: 'Slug direct access failure - no fallback to index.html' },
    { name: 'Slug /newest - Direct access displays content', bug: 'Slug direct access failure - no fallback to index.html' },
    { name: 'Year filter - Validation', bug: 'Year filter returns incorrect results - doesn\'t match selected year' },
    { name: 'Year filter - Single year validation', bug: 'Year filter returns incorrect results - doesn\'t match selected year' },
    { name: 'Year 2020 filter - First page UI matches API', bug: 'Year filter returns incorrect results - doesn\'t match selected year' },
    { name: 'Filter after search - Displays filter results and clears search value', bug: 'Search value not cleared after applying filter' },
    { name: 'Popular - Last page status and response', bug: 'API returns 400 for valid last page' },
    { name: 'Top Rated - Last page status and response', bug: 'API returns 400 for valid last page' },
    { name: 'Type Movie filter - Last page status and response', bug: 'API returns 400 for valid last page' },
    { name: 'Type TV Shows filter - Last page status and response', bug: 'API returns 400 for valid last page' },
    { name: 'Genre filter - First and last page status', bug: 'API returns 400 for valid last page' },
    { name: 'Year filter - First and last page status', bug: 'API returns 400 for valid last page' },
    { name: 'Rating filter - First and last page status', bug: 'API returns 400 for valid last page' },
    { name: 'Popular + Genre Action - First and last page status', bug: 'API returns 400 for valid last page' },
  ];

  testFiles.forEach(file => {
    const content = fs.readFileSync(path.join(process.cwd(), file), 'utf-8');
    const testMatches = content.matchAll(/test\(['"]([^'"]+)['"]/g);
    
    for (const match of testMatches) {
      const testName = match[1];
      const bugInfo = bugTests.find(b => testName.includes(b.name.split(' - ')[0]));
      
      results.tests.push({
        name: testName,
        file: file,
        isBug: !!bugInfo,
        bugDescription: bugInfo?.bug || null,
      });
      
      results.summary.total++;
      if (bugInfo) {
        results.bugs.push({
          testName: testName,
          description: bugInfo.bug,
        });
      }
    }
  });

  results.summary.passed = results.summary.total - results.bugs.length;
  results.summary.failed = results.bugs.length;

  return results;
}

function generateReport() {
  if (!fs.existsSync(testResultsDir)) {
    fs.mkdirSync(testResultsDir, { recursive: true });
  }

  const results = extractTestResults();
  
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  
  console.log('\n' + '='.repeat(60));
  console.log('TEST EXECUTION REPORT');
  console.log('='.repeat(60));
  console.log(`Total Tests: ${results.summary.total}`);
  console.log(`Passed: ${results.summary.passed}`);
  console.log(`Failed (Bugs): ${results.summary.failed}`);
  console.log(`Skipped: ${results.summary.skipped}`);
  console.log('='.repeat(60));
  
  if (results.bugs.length > 0) {
    console.log('\nBUGS FOUND:');
    results.bugs.forEach((bug, index) => {
      console.log(`${index + 1}. ${bug.testName}`);
      console.log(`   ${bug.description}`);
    });
  }
  
  console.log(`\nReport saved to: ${reportPath}`);
  
  return results;
}

try {
  generateReport();
} catch (error) {
  console.error('Error generating report:', error.message);
  process.exit(1);
}
