# HTTP Status Code Mock API
 
A Cloudflare Worker that acts as a mock REST API web server for testing various HTTP status codes. Built with Hono framework and TypeScript.
 
[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/aperauch/HTTP-Mocker)
 
## Features
 
![HTTP Mocker OpenAPI UI](HTTP_Mocker_OpenAPI_UI.png)
 
- **45+ HTTP Status Codes**: Test common and vendor-specific HTTP status codes
- **Multiple HTTP Methods**: All endpoints support GET, POST, PUT, PATCH, and DELETE
- **Standard & Vendor-Specific Codes**: Includes status codes for NGINX, Apache, AWS, and Cloudflare
- **JSON Responses**: Every response includes the status code, message, description, and timestamp
- **Request Echo**: Responses include request method, path, query, body, and key headers for debugging
- **Delay Simulation**: Add `?delay=<seconds>` to any endpoint to simulate slow responses (max 30s)
- **Custom Response Body**: Return custom JSON or text with `?body=<content>`
- **Custom Headers**: Inject custom headers using `?header-<name>=<value>`
- **Response Size Control**: Test large payloads with `?size=<bytes>`
- **Content-Type Variations**: Get text, XML, or HTML responses with `?type=<format>`
- **Redirect Support**: 3xx codes support actual redirects with `?location=<url>`
- **Random Status Codes**: Chaos testing with `/random` endpoint
- **Structured Test Scenarios**: Pre-configured sequences like flaky-api, rate-limited, etc.
- **Health Checks**: Standard `/health` and `/ping` endpoints
- **Metrics & Logs**: Built-in `/metrics` and `/logs` endpoints for monitoring (in-memory)
- **Interactive Swagger UI**: OpenAPI 3.0 documentation at `/docs` with interactive testing
- **Full CORS Support**: Configured to allow all origins, methods, and headers for easy testing
- **Caching Disabled**: All responses include cache-control headers to prevent caching
- **Comprehensive Documentation**: Built-in endpoint listing at the root path

## Installation

```bash
npm install
```

## Development

Start the development server:

```bash
npm run dev
```

The API will be available at `http://localhost:5173`

## Deployment

Deploy to Cloudflare Workers:

```bash
npm run deploy
```

## Testing

Test all API endpoints and features:

```bash
# Automated test suite (40+ tests)
npm run test

# Or use the bash script
npm run test:bash

# Test against dev server
npm run test:dev
```

See [TESTING.md](TESTING.md) for comprehensive testing guide, including:
- Manual testing examples
- Integration testing
- Load testing
- CI/CD setup

## API Usage

### Interactive API Documentation

**Scalar API Reference UI** is available at the root path for interactive API exploration:

**Development:**
```
http://localhost:5173/
```

**Production:**
```
https://your-worker-name.your-account.workers.dev/
```

**Custom Domain (if configured):**
```
https://api.example.com/
https://mock.example.net/
```

Features:
- 📖 Complete API documentation
- 🧪 Interactive request testing
- 📋 OpenAPI 3.0 specification
- 🎯 Try all endpoints directly from the browser
- 🌐 **Automatically detects the current URL** - works with localhost, workers.dev, and custom domains

The raw OpenAPI spec is available at `/openapi.json` and dynamically adapts to your deployment URL.

### API Information Endpoint

**GET** `/info` - Returns a JSON list of all available endpoints

```bash
curl http://localhost:5173/info
```

Response:
```json
{
  "message": "HTTP Status Code Mock API",
  "description": "Test various HTTP status codes for web applications",
  "supportedMethods": ["GET", "POST", "PUT", "PATCH", "DELETE"],
  "totalEndpoints": 45,
  "endpoints": [
    {
      "endpoint": "/200",
      "url": "http://localhost:5173/200",
      "statusCode": 200,
      "message": "OK"
    },
    ...
  ]
}
```

### Cloudflare Testing Recipes

These examples assume your worker is reachable at `https://api.example.com`. Replace this with your own Workers.dev or custom domain.

#### Basic smoke test through Cloudflare

```bash
# Health and ping endpoints
curl https://api.example.com/health
curl https://api.example.com/ping

# Simple success and error responses
curl https://api.example.com/200
curl https://api.example.com/500?delay=2
```

#### Test caching and edge behavior

```bash
# Call the same URL multiple times to observe cache headers and CF-Cache-Status
curl -i https://api.example.com/200
curl -i https://api.example.com/200
```

#### Test rate limiting or WAF-style rules

```bash
# Generate repeated requests to exercise rate limiting or security rules
for i in {1..20}; do curl -s -o /dev/null -w "%{http_code}\n" https://api.example.com/200; done
```

You can also use any of the existing query parameters (`delay`, `size`, `body`, `header-*`, `codes`, scenarios, and more) with your Cloudflare hostname instead of `localhost` to validate your configuration.

### Test a Status Code

Any endpoint can be called with GET, POST, PUT, PATCH, or DELETE methods.

**GET** `/{status_code}` - Returns the specified HTTP status code

```bash
# Test a 200 OK response
curl http://localhost:5173/200

# Test a 404 Not Found response
curl http://localhost:5173/404

# Test a 500 Internal Server Error
curl http://localhost:5173/500

# Test with POST method
curl -X POST http://localhost:5173/201

# Test with PUT method
curl -X PUT http://localhost:5173/204
```

Response format:
```json
{
  "code": 404,
  "message": "Not Found",
  "description": "The requested resource could not be found",
  "timestamp": "2024-11-06T19:02:00.000Z",
  "request": {
    "method": "GET",
    "path": "/404",
    "query": null,
    "headers": {
      "user-agent": "curl/7.88.1",
      "content-type": null,
      "accept": "*/*",
      "origin": null,
      "referer": null
    }
  }
}
```

### Request Echo

Every response includes details about the request that was made. This is useful for:
- Debugging client requests
- Verifying headers are being sent correctly
- Testing proxy/middleware behavior
- Confirming CORS headers

### CORS Support

The API is configured with permissive CORS settings to allow testing from any origin:
- **Allowed Origins**: `*` (all origins)
- **Allowed Methods**: GET, POST, PUT, PATCH, DELETE, OPTIONS
- **Allowed Headers**: `*` (all headers)
- **Credentials**: Supported

This allows you to test the API directly from browser console or web applications:

```javascript
// Works from any web page
fetch('http://localhost:5173/200')
  .then(res => res.json())
  .then(data => console.log(data))
```

### Caching

All responses include cache-control headers to prevent caching:
- `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate`
- `Pragma: no-cache`
- `Expires: 0`
- `Surrogate-Control: no-store`

This ensures you always get fresh responses when testing.

### Cloudflare Reserved Paths

When deployed to Cloudflare Workers, the `/cdn-cgi/*` path is **reserved by Cloudflare** for internal services. Requests to these paths are intercepted at the edge and never reach the Worker.

**Reserved paths include:**
- `/cdn-cgi/access/` — Cloudflare Access authentication
- `/cdn-cgi/trace` — Cloudflare debug information
- `/cdn-cgi/challenge-platform/` — Bot management and Turnstile
- `/cdn-cgi/rum` — Real User Monitoring

**Example:**
```bash
# ❌ Will NOT work - Cloudflare intercepts this request
curl https://your-worker.workers.dev/cdn-cgi/access/401

# ✅ Works as expected
curl https://your-worker.workers.dev/mock-cdn-cgi/access/401
curl https://your-worker.workers.dev/cloudflare/access/401
```

**Workaround:** Use alternative path prefixes like `/mock-cdn-cgi/` or `/cf-mock/` if you need to simulate Cloudflare-related endpoints.

### Delay Simulation

Test timeout scenarios and slow network conditions by adding a `delay` query parameter to any endpoint:

```bash
# 3 second delay before responding
curl http://localhost:5173/200?delay=3

# 5 second delay with a 500 error
curl http://localhost:5173/500?delay=5

# Test 10 second timeout with 504 Gateway Timeout
curl http://localhost:5173/504?delay=10

# Half second delay (supports decimals)
curl http://localhost:5173/200?delay=0.5
```

**Features:**
- Accepts delay in seconds (supports decimals, e.g., 0.5 for 500ms)
- Maximum delay: 30 seconds
- Invalid or negative values are ignored
- Works with all HTTP methods
- Delay information included in response body

Example response with delay:
```json
{
  "code": 500,
  "message": "Internal Server Error",
  "description": "...",
  "timestamp": "2024-11-06T19:19:00.000Z",
  "delay": {
    "requested": 5,
    "actual": 5,
    "unit": "seconds"
  },
  "request": { ... }
}
```

**Use cases:**
- Test client timeout handling
- Verify loading states and spinners
- Test retry logic and circuit breakers
- Simulate slow network conditions
- Validate user experience with slow APIs

### Custom Response Body

Override the default response body with your own JSON or text content:

```bash
# Custom JSON response
curl "http://localhost:5173/200?body={\"custom\":\"data\",\"test\":true}"

# Custom text response
curl "http://localhost:5173/200?body=Custom text response"

# Combine with status codes
curl "http://localhost:5173/400?body={\"error\":\"validation_failed\",\"fields\":[\"email\"]}"
```

**Use cases:**
- Test specific response structures
- Validate JSON parsing
- Test error handling with custom error formats

### Custom Headers

Inject custom headers into the response:

```bash
# Single custom header
curl "http://localhost:5173/200?header-X-Custom-Header=value"

# Multiple custom headers
curl "http://localhost:5173/200?header-X-Request-ID=abc123&header-X-Rate-Limit=100"

# Simulate auth headers
curl "http://localhost:5173/401?header-WWW-Authenticate=Bearer realm=\"api\""
```

**Use cases:**
- Test authentication header parsing
- Validate rate limit header handling
- Test custom application headers

### Response Size Control

Test large response handling:

```bash
# 1KB response
curl "http://localhost:5173/200?size=1000"

# 100KB response
curl "http://localhost:5173/200?size=100000"

# 1MB response (maximum)
curl "http://localhost:5173/200?size=1000000"
```

The response includes a `padding` field filled with characters to reach the desired size.

**Use cases:**
- Test bandwidth limits
- Validate large payload handling
- Test memory management

### Content-Type Variations

Get responses in different formats:

```bash
# Plain text response
curl "http://localhost:5173/200?type=text"

# XML response
curl "http://localhost:5173/500?type=xml"

# HTML response
curl "http://localhost:5173/404?type=html"
```

**Use cases:**
- Test content-type parsing
- Validate XML/HTML handling
- Test Accept header logic

### Redirect Support

3xx status codes can perform actual redirects:

```bash
# Redirect to example.com (default)
curl -L "http://localhost:5173/301"

# Custom redirect location
curl -L "http://localhost:5173/302?location=https://github.com"

# Temporary redirect
curl -L "http://localhost:5173/307?location=https://google.com"
```

The `Location` header is set, and the response body is empty (proper HTTP redirect).

**Use cases:**
- Test redirect following
- Validate Location header parsing
- Test redirect loops and limits

### Random Status Codes

Simulate unpredictable API behavior:

```bash
# Random code from all supported codes
curl http://localhost:5173/random

# Random code from specific subset
curl "http://localhost:5173/random?codes=200,500,503"

# Random errors only
curl "http://localhost:5173/random?codes=500,502,503,504"
```

Each response includes a `randomSelection` field showing which code was selected.

**Use cases:**
- Chaos engineering testing
- Validate error handling resilience
- Test retry strategies

### Structured Test Scenarios

Pre-configured sequences that simulate real-world API behaviors:

```bash
# Flaky API (intermittent failures)
curl http://localhost:5173/scenario/flaky-api

# Rate limited API
curl http://localhost:5173/scenario/rate-limited

# Gradual failure (service degradation)
curl http://localhost:5173/scenario/gradual-failure

# List all scenarios
curl http://localhost:5173/scenarios
```

**Available Scenarios:**
- **flaky-api**: Intermittent 500/503 errors
- **rate-limited**: Sequence of 429 responses
- **gradual-failure**: Service health degrades over time
- **slow-then-fast**: Initially slow (504) then recovers
- **auth-flow**: Authentication state changes
- **maintenance**: Continuous 503 responses
- **partial-outage**: Mix of success and failures
- **gateway-issues**: Various 502/503/504 errors

Scenarios loop through their sequence - call repeatedly to progress through steps.

**Use cases:**
- Test retry logic
- Validate circuit breaker behavior
- Simulate realistic failure patterns
- Integration testing

### Health Checks

Standard health check endpoints:

```bash
# Health status
curl http://localhost:5173/health

# Simple ping
curl http://localhost:5173/ping
```

**Use cases:**
- Load balancer health checks
- Monitoring systems
- Kubernetes liveness/readiness probes

### Metrics & Logs

Monitor API usage with built-in metrics and request logs:

```bash
# View metrics
curl http://localhost:5173/metrics

# View recent logs (default: last 50 requests)
curl http://localhost:5173/logs

# View last 100 logs
curl "http://localhost:5173/logs?limit=100"

# View logs since a specific timestamp
curl "http://localhost:5173/logs?since=2024-01-01T00:00:00Z"
```

**Metrics include:**
- Total request count
- Requests by status code
- Requests by endpoint
- Requests by HTTP method
- Uptime since last cold start

**Logs include:**
- Timestamp
- HTTP method
- Path
- Status code
- Response duration (ms)
- User agent

**Note:** Metrics and logs are stored in-memory and reset on Cloudflare Worker cold starts (stateless). Maximum 100 log entries are kept using a ring buffer.

**Use cases:**
- Debug API behavior
- Monitor usage patterns
- Identify popular endpoints
- Track response times

### Request Body Echo

POST, PUT, and PATCH requests automatically include the request body in the response:

```bash
# Send JSON body
curl -X POST http://localhost:5173/201 \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com"}'

# Response includes:
# "request": {
#   "body": {"username":"test","email":"test@example.com"}
# }
```

**Use cases:**
- Verify request payloads
- Test JSON serialization
- Debug API clients

## Supported Status Codes

### 2xx Success
- `200` - OK
- `201` - Created
- `202` - Accepted
- `203` - Non-Authoritative Information
- `204` - No Content
- `218` - This is fine (Apache Web Server)

### 3xx Redirection
- `301` - Moved Permanently
- `302` - Found
- `307` - Temporary Redirect

### 4xx Client Errors
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `405` - Method Not Allowed
- `406` - Not Acceptable
- `407` - Proxy Authentication Required
- `408` - Request Timeout
- `409` - Conflict
- `418` - I'm a teapot
- `429` - Too Many Requests

### 4xx Vendor-Specific (NGINX, AWS)
- `444` - No Response (Nginx)
- `460` - Client Closed Connection (AWS)
- `463` - Too Many IP Addresses (AWS)
- `464` - Incompatible Protocol (AWS)
- `494` - Request Header Too Large (Nginx)
- `495` - SSL Certificate Error (Nginx)
- `496` - SSL Certificate Required (Nginx)
- `497` - HTTP Request Sent to HTTPS Port (Nginx)
- `499` - Client Closed Request (Nginx)

### 5xx Server Errors
- `500` - Internal Server Error
- `501` - Not Implemented
- `502` - Bad Gateway
- `503` - Service Unavailable
- `504` - Gateway Timeout
- `505` - HTTP Version Not Supported
- `509` - Bandwidth Limit Exceeded (Apache/cPanel)

### 5xx Vendor-Specific (Cloudflare)
- `520` - Web Server Returned an Unknown Error (Cloudflare)
- `521` - Web Server Is Down (Cloudflare)
- `522` - Connection Timed Out (Cloudflare)
- `523` - Origin Is Unreachable (Cloudflare)
- `524` - A Timeout Occurred (Cloudflare)
- `525` - SSL Handshake Failed (Cloudflare)
- `526` - Invalid SSL Certificate (Cloudflare)
- `527` - Railgun Error (Cloudflare)
- `530` - Origin DNS Error (Cloudflare)
- `561` - Unauthorized (AWS)

## Project Structure

```
src/
├── index.tsx        # Main application with API routes
├── status-codes.ts  # HTTP status code definitions
├── renderer.tsx     # (Not used in API mode)
└── style.css        # (Not used in API mode)
```

## Tech Stack

- **Cloudflare Workers**: Serverless deployment platform
- **Hono**: Fast, lightweight web framework
- **TypeScript**: Type-safe development
- **Vite**: Build tool and dev server

## Type Generation

Generate/synchronize types based on your Worker configuration:

```bash
npm run cf-typegen
```

## License

MIT

This project is provided "as is", without any warranty of any kind, express or implied. The author and contributors cannot be held liable for any claim, damages, or other liability arising from, out of, or in connection with the software or the use of the software. The software does not guarantee any particular behavior, availability, performance, or fitness for a particular purpose.
