#!/usr/bin/env node

/**
 * Comprehensive API Test Suite
 * Tests all endpoints and features of the HTTP Status Code Mock API
 */

const BASE_URL = process.env.API_URL || 'http://localhost:5174';

class APITester {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.passed = 0;
    this.failed = 0;
    this.tests = [];
  }

  async test(name, testFn) {
    try {
      await testFn();
      this.passed++;
      console.log(`✅ ${name}`);
    } catch (error) {
      this.failed++;
      console.error(`❌ ${name}`);
      console.error(`   Error: ${error.message}`);
    }
  }

  async fetch(path, options = {}) {
    const url = `${this.baseUrl}${path}`;
    const response = await fetch(url, options);
    const contentType = response.headers.get('content-type');
    
    let body;
    if (contentType && contentType.includes('application/json')) {
      body = await response.json();
    } else {
      body = await response.text();
    }
    
    return { response, body, status: response.status, headers: response.headers };
  }

  assert(condition, message) {
    if (!condition) {
      throw new Error(message || 'Assertion failed');
    }
  }

  async runAllTests() {
    console.log(`\n🧪 Testing HTTP Status Code Mock API: ${this.baseUrl}\n`);

    // Test API documentation UI at root
    await this.test('Root endpoint returns API documentation UI', async () => {
      const { body, status } = await this.fetch('/');
      this.assert(status === 200, 'Status should be 200');
      this.assert(typeof body === 'string', 'Should return HTML string');
    });

    // Test info endpoint
    await this.test('Info endpoint returns API info', async () => {
      const { body, status } = await this.fetch('/info');
      this.assert(status === 200, 'Status should be 200');
      this.assert(body.message === 'HTTP Status Code Mock API', 'Should have correct message');
      this.assert(Array.isArray(body.endpoints), 'Should have endpoints array');
    });

    // Test basic status codes
    await this.test('GET /200 returns 200 OK', async () => {
      const { body, status } = await this.fetch('/200');
      this.assert(status === 200, 'Status should be 200');
      this.assert(body.code === 200, 'Body should contain code 200');
      this.assert(body.message === 'OK', 'Should have OK message');
    });

    await this.test('GET /404 returns 404 Not Found', async () => {
      const { body, status } = await this.fetch('/404');
      this.assert(status === 404, 'Status should be 404');
      this.assert(body.code === 404, 'Body should contain code 404');
    });

    await this.test('GET /500 returns 500 Internal Server Error', async () => {
      const { body, status } = await this.fetch('/500');
      this.assert(status === 500, 'Status should be 500');
      this.assert(body.code === 500, 'Body should contain code 500');
    });

    // Test different HTTP methods
    await this.test('POST /201 works', async () => {
      const { body, status } = await this.fetch('/201', { method: 'POST' });
      this.assert(status === 201, 'Status should be 201');
      this.assert(body.request.method === 'POST', 'Should echo POST method');
    });

    await this.test('PUT /200 works', async () => {
      const { body, status } = await this.fetch('/200', { method: 'PUT' });
      this.assert(status === 200, 'Status should be 200');
      this.assert(body.request.method === 'PUT', 'Should echo PUT method');
    });

    await this.test('DELETE /204 works', async () => {
      const { body, status } = await this.fetch('/204', { method: 'DELETE' });
      this.assert(status === 204, 'Status should be 204');
      // 204 No Content must not have a body, so we can't check body properties
      this.assert(body === '', 'Body should be empty for 204');
    });

    // Test request echo
    await this.test('Request echo includes headers', async () => {
      const { body } = await this.fetch('/200');
      this.assert(body.request, 'Should have request object');
      this.assert(body.request.headers, 'Should have headers');
      this.assert(body.request.method, 'Should have method');
      this.assert(body.request.path, 'Should have path');
    });

    // Test request body echo
    await this.test('POST with JSON body is echoed', async () => {
      const testData = { test: 'data', number: 123 };
      const { body } = await this.fetch('/201', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testData)
      });
      this.assert(body.request.body, 'Should have request body');
      this.assert(body.request.body.test === 'data', 'Should echo body data');
    });

    // Test delay simulation
    await this.test('Delay parameter works', async () => {
      const start = Date.now();
      const { body } = await this.fetch('/200?delay=1');
      const duration = Date.now() - start;
      this.assert(duration >= 1000, 'Should delay at least 1 second');
      this.assert(body.delay, 'Should have delay info');
      this.assert(body.delay.actual === 1, 'Should show 1 second delay');
    });

    // Test custom response body
    await this.test('Custom body parameter works (JSON)', async () => {
      const customBody = encodeURIComponent('{"custom":"data"}');
      const { body } = await this.fetch(`/200?body=${customBody}`);
      this.assert(body.custom === 'data', 'Should return custom body');
    });

    await this.test('Custom body parameter works (text)', async () => {
      const { body } = await this.fetch('/200?body=HelloWorld');
      this.assert(body === 'HelloWorld', 'Should return custom text');
    });

    // Test custom headers
    await this.test('Custom headers are injected', async () => {
      const { headers } = await this.fetch('/200?header-X-Custom-Test=TestValue');
      this.assert(headers.get('x-custom-test') === 'TestValue', 'Should have custom header');
    });

    // Test response size control
    await this.test('Response size control works', async () => {
      const { body } = await this.fetch('/200?size=1000');
      this.assert(body.padding, 'Should have padding field');
      this.assert(body.padding.length === 1000, 'Padding should be 1000 chars');
    });

    // Test content-type variations
    await this.test('Text content-type works', async () => {
      const { body, headers } = await this.fetch('/200?type=text');
      this.assert(typeof body === 'string', 'Should return text');
      this.assert(body.includes('200'), 'Should contain status code');
    });

    await this.test('XML content-type works', async () => {
      const { body, headers } = await this.fetch('/500?type=xml');
      this.assert(body.includes('<?xml'), 'Should be XML');
      this.assert(body.includes('<code>500</code>'), 'Should contain status code');
    });

    await this.test('HTML content-type works', async () => {
      const { body } = await this.fetch('/404?type=html');
      this.assert(body.includes('<!DOCTYPE html>'), 'Should be HTML');
      this.assert(body.includes('404'), 'Should contain status code');
    });

    // Test redirect support
    await this.test('Redirect sets Location header', async () => {
      const { headers, status } = await this.fetch('/301?location=https://example.com', {
        redirect: 'manual'
      });
      this.assert(status === 301, 'Status should be 301');
      this.assert(headers.get('location') === 'https://example.com', 'Should have Location header');
    });

    // Test random endpoint
    await this.test('Random endpoint returns valid status', async () => {
      const { body, status } = await this.fetch('/random');
      this.assert(status >= 200 && status < 600, 'Should be valid HTTP status');
      this.assert(body.randomSelection, 'Should have random selection info');
      this.assert(body.randomSelection.selected, 'Should show selected code');
    });

    await this.test('Random endpoint with codes filter works', async () => {
      const { body, status } = await this.fetch('/random?codes=200,201,202');
      this.assert([200, 201, 202].includes(status), 'Should be one of filtered codes');
      this.assert(body.randomSelection.availableCodes.length === 3, 'Should have 3 available codes');
    });

    // Test scenarios
    await this.test('Scenario endpoint works', async () => {
      const { body, status } = await this.fetch('/scenario/flaky-api');
      this.assert(body.scenario, 'Should have scenario info');
      this.assert(body.scenario.name === 'Flaky API', 'Should have correct scenario name');
      this.assert(body.scenario.step, 'Should have step number');
    });

    await this.test('Scenario cycles through sequence', async () => {
      // Call multiple times to ensure it cycles
      for (let i = 0; i < 3; i++) {
        const { body } = await this.fetch('/scenario/maintenance');
        this.assert(body.code === 503, 'Maintenance should always return 503');
      }
    });

    await this.test('Scenarios list endpoint works', async () => {
      const { body } = await this.fetch('/scenarios');
      this.assert(body.scenarios, 'Should have scenarios array');
      this.assert(body.scenarios.length > 0, 'Should have at least one scenario');
    });

    // Test health endpoints
    await this.test('Health endpoint works', async () => {
      const { body, status } = await this.fetch('/health');
      this.assert(status === 200, 'Status should be 200');
      this.assert(body.status === 'healthy', 'Should be healthy');
    });

    await this.test('Ping endpoint works', async () => {
      const { body, status } = await this.fetch('/ping');
      this.assert(status === 200, 'Status should be 200');
      this.assert(body === 'pong', 'Should return pong');
    });

    // Test metrics endpoint
    await this.test('Metrics endpoint works', async () => {
      const { body, status } = await this.fetch('/metrics');
      this.assert(status === 200, 'Status should be 200');
      this.assert(body.totalRequests !== undefined, 'Should have totalRequests');
      this.assert(body.requestsByStatusCode, 'Should have requestsByStatusCode');
      this.assert(body.requestsByEndpoint, 'Should have requestsByEndpoint');
      this.assert(body.requestsByMethod, 'Should have requestsByMethod');
    });

    // Test logs endpoint
    await this.test('Logs endpoint works', async () => {
      const { body, status } = await this.fetch('/logs');
      this.assert(status === 200, 'Status should be 200');
      this.assert(Array.isArray(body.logs), 'Should have logs array');
      this.assert(body.total !== undefined, 'Should have total count');
    });

    await this.test('Logs limit parameter works', async () => {
      const { body } = await this.fetch('/logs?limit=5');
      this.assert(body.logs.length <= 5, 'Should limit to 5 logs');
      this.assert(body.params.limit === 5, 'Should show limit in params');
    });

    // Test request inspector endpoint
    await this.test('Request inspector endpoint echoes request details', async () => {
      const payload = { source: 'test-inspector', count: 1 };
      const { body, status } = await this.fetch('/inspect?foo=bar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Test-Header': 'Inspector'
        },
        body: JSON.stringify(payload)
      });

      this.assert(status === 200, 'Status should be 200');
      this.assert(body.method === 'POST', 'Should echo HTTP method');
      this.assert(body.path === '/inspect', 'Should echo request path');
      this.assert(body.query && body.query.foo === 'bar', 'Should echo query parameters');
      this.assert(body.body && body.body.source === 'test-inspector', 'Should echo JSON body');
      this.assert(body.headers && body.headers['x-test-header'] === 'Inspector', 'Should echo custom header');
    });

    // Test documentation endpoints
    await this.test('OpenAPI spec endpoint works', async () => {
      const { body, status } = await this.fetch('/openapi.json');
      this.assert(status === 200, 'Status should be 200');
      this.assert(body.openapi, 'Should have openapi version');
      this.assert(body.info, 'Should have info object');
      this.assert(body.paths, 'Should have paths object');
    });

    // Test CORS headers
    await this.test('CORS headers are present', async () => {
      const { headers } = await this.fetch('/200');
      this.assert(headers.get('access-control-allow-origin'), 'Should have CORS origin header');
    });

    // Test cache headers
    await this.test('Cache-Control headers prevent caching', async () => {
      const { headers } = await this.fetch('/200');
      const cacheControl = headers.get('cache-control');
      this.assert(cacheControl && cacheControl.includes('no-store'), 'Should have no-store');
    });

    // Test unsupported endpoint
    await this.test('Unsupported endpoint returns 404', async () => {
      const { body, status } = await this.fetch('/999');
      this.assert(status === 404, 'Should return 404');
      this.assert(body.error === 'Not Found', 'Should have error message');
    });

    // Test feature combinations
    await this.test('Multiple features can be combined', async () => {
      const { body, headers } = await this.fetch('/200?delay=0.5&size=100&header-X-Test=Combined');
      this.assert(body.delay, 'Should have delay');
      this.assert(body.padding, 'Should have padding');
      this.assert(headers.get('x-test') === 'Combined', 'Should have custom header');
    });

    // Print summary
    console.log('\n' + '='.repeat(50));
    console.log(`✅ Passed: ${this.passed}`);
    console.log(`❌ Failed: ${this.failed}`);
    console.log(`📊 Total:  ${this.passed + this.failed}`);
    console.log('='.repeat(50) + '\n');

    if (this.failed > 0) {
      process.exit(1);
    }
  }
}

// Run tests
const tester = new APITester(BASE_URL);
tester.runAllTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
