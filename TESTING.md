# Testing Guide

This guide explains how to test all features of the HTTP Status Code Mock API.

## Quick Start

### Option 1: Automated Node.js Test Suite (Recommended)

The comprehensive test suite covers all endpoints and features:

```bash
# Start the dev server in one terminal
npm run dev

# Run tests in another terminal
npm run test

# Or test against a specific URL
API_URL=http://localhost:5174 npm run test
```

The test suite checks:
- ✅ All HTTP status code endpoints (200, 404, 500, etc.)
- ✅ All HTTP methods (GET, POST, PUT, PATCH, DELETE)
- ✅ Request echo functionality
- ✅ Request body echo
- ✅ Delay simulation
- ✅ Custom response bodies
- ✅ Custom headers
- ✅ Response size control
- ✅ Content-type variations (text, XML, HTML)
- ✅ Redirect support
- ✅ Random status codes
- ✅ Test scenarios
- ✅ Health checks
- ✅ Metrics and logs
- ✅ CORS headers
- ✅ Cache control headers
- ✅ Feature combinations

### Option 2: Bash Script

A simpler bash script for quick validation:

```bash
# Make executable (first time only)
chmod +x test-api.sh

# Run tests
./test-api.sh

# Or against a specific URL
./test-api.sh http://localhost:5174
```

## Manual Testing

### Testing Individual Features

#### 1. Basic Status Codes
```bash
curl http://localhost:5174/200
curl http://localhost:5174/404
curl http://localhost:5174/500
curl http://localhost:5174/301
```

#### 2. HTTP Methods
```bash
curl -X GET http://localhost:5174/200
curl -X POST http://localhost:5174/201
curl -X PUT http://localhost:5174/200
curl -X PATCH http://localhost:5174/200
curl -X DELETE http://localhost:5174/204
```

#### 3. Request Body Echo
```bash
curl -X POST http://localhost:5174/201 \
  -H "Content-Type: application/json" \
  -d '{"test":"data","value":123}'
```

#### 4. Delay Simulation
```bash
# 2 second delay
time curl "http://localhost:5174/200?delay=2"

# Fractional delays
curl "http://localhost:5174/200?delay=0.5"
```

#### 5. Custom Response Body
```bash
# Custom JSON
curl "http://localhost:5174/200?body={\"custom\":\"response\"}"

# Custom text
curl "http://localhost:5174/200?body=Hello World"
```

#### 6. Custom Headers
```bash
# Single header (use -v to see headers)
curl -v "http://localhost:5174/200?header-X-Custom=TestValue"

# Multiple headers
curl -v "http://localhost:5174/200?header-X-Request-ID=123&header-X-Session=abc"
```

#### 7. Response Size Control
```bash
# 1KB response
curl "http://localhost:5174/200?size=1000"

# 100KB response
curl "http://localhost:5174/200?size=100000"
```

#### 8. Content-Type Variations
```bash
# Plain text
curl "http://localhost:5174/200?type=text"

# XML
curl "http://localhost:5174/500?type=xml"

# HTML
curl "http://localhost:5174/404?type=html"
```

#### 9. Redirect Support
```bash
# Follow redirects with -L
curl -L "http://localhost:5174/301?location=https://github.com"

# See redirect without following (use -v)
curl -v "http://localhost:5174/302?location=https://example.com"
```

#### 10. Random Status Codes
```bash
# Random from all codes
curl http://localhost:5174/random

# Random from specific codes
curl "http://localhost:5174/random?codes=200,500,503"

# Call multiple times to see variation
for i in {1..5}; do curl http://localhost:5174/random; echo; done
```

#### 11. Test Scenarios
```bash
# Flaky API
curl http://localhost:5174/scenario/flaky-api

# Call multiple times to see sequence
for i in {1..10}; do 
  curl http://localhost:5174/scenario/flaky-api
  echo
done

# Rate limited
curl http://localhost:5174/scenario/rate-limited

# List all scenarios
curl http://localhost:5174/scenarios
```

#### 12. Health Checks
```bash
curl http://localhost:5174/health
curl http://localhost:5174/ping
```

#### 13. Metrics & Logs
```bash
# View metrics
curl http://localhost:5174/metrics

# View logs
curl http://localhost:5174/logs

# Limit logs
curl "http://localhost:5174/logs?limit=10"

# Filter by timestamp
curl "http://localhost:5174/logs?since=2024-01-01T00:00:00Z"
```

### Testing Feature Combinations

```bash
# Delayed custom response with custom headers
curl "http://localhost:5174/200?delay=1&body={\"status\":\"ok\"}&header-X-Test=combined"

# Large XML response with delay
curl "http://localhost:5174/500?type=xml&size=5000&delay=0.5"

# Custom body with size padding
curl "http://localhost:5174/200?body={\"data\":true}&size=1000"
```

## Integration Testing

### Using with Testing Frameworks

#### Example: Jest/Vitest
```javascript
import { describe, it, expect } from 'vitest'

describe('HTTP Mock API', () => {
  const BASE_URL = 'http://localhost:5174'
  
  it('should return 200 status', async () => {
    const response = await fetch(`${BASE_URL}/200`)
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data.code).toBe(200)
  })
  
  it('should echo request body', async () => {
    const testData = { test: 'data' }
    const response = await fetch(`${BASE_URL}/201`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testData)
    })
    const data = await response.json()
    expect(data.request.body).toEqual(testData)
  })
})
```

#### Example: Playwright
```javascript
import { test, expect } from '@playwright/test'

test('should handle various status codes', async ({ request }) => {
  const response = await request.get('http://localhost:5174/404')
  expect(response.status()).toBe(404)
  const body = await response.json()
  expect(body.code).toBe(404)
})
```

## Load Testing

### Using Apache Bench
```bash
# 1000 requests, 10 concurrent
ab -n 1000 -c 10 http://localhost:5174/200
```

### Using wrk
```bash
# 10 second test, 10 threads, 100 connections
wrk -t10 -c100 -d10s http://localhost:5174/200
```

## Continuous Integration

### GitHub Actions Example
```yaml
name: Test API

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: npm run dev &
      - run: sleep 5  # Wait for server to start
      - run: npm run test
```

## Troubleshooting

### Server Not Running
If tests fail with connection errors:
1. Ensure dev server is running: `npm run dev`
2. Check the correct port (default: 5174)
3. Wait a few seconds for server to start

### Port Conflicts
If port 5174 is in use:
```bash
# Use a different port
PORT=8787 npm run dev

# Then test against it
API_URL=http://localhost:8787 npm run test
```

### Timeout Errors
For delay tests:
- Ensure delay parameter is reasonable (max 30s)
- Check network connectivity
- Increase timeout in test scripts if needed

## Test Coverage

Current test coverage includes:
- ✅ 45+ HTTP status codes
- ✅ 5 HTTP methods
- ✅ 10+ feature combinations
- ✅ 8 pre-configured scenarios
- ✅ Error handling and edge cases
- ✅ CORS and caching behavior

Total automated tests: **40+**

## Next Steps

After testing locally:
1. Deploy to Cloudflare Workers: `npm run deploy`
2. Test against production URL
3. Set up monitoring and alerts
4. Add custom scenarios for your use cases
