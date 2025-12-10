# HTTP Mock Worker - Usage Examples

This guide provides practical examples for testing HTTP status codes using the browser, Scalar UI, and curl.

## Base URL

Replace `{BASE_URL}` with your deployment URL (e.g., `https://your-worker.workers.dev` or `http://localhost:5174` for local development).

---

## Browser Examples

Simply paste these URLs into your browser's address bar.

### Basic Status Codes

```
{BASE_URL}/200
{BASE_URL}/404
{BASE_URL}/500
```

### Custom Paths with Status Codes

Append any status code to any path:

```
{BASE_URL}/api/v1/users/200
{BASE_URL}/my/custom/endpoint/503
{BASE_URL}/testing/webhook/callback/201
```

### With Query Parameters

**Add delay (simulate latency):**
```
{BASE_URL}/200?delay=2
{BASE_URL}/api/users/500?delay=5
```

**Custom response body:**
```
{BASE_URL}/200?body={"status":"success","data":[1,2,3]}
```

**Change content type:**
```
{BASE_URL}/200?type=text
{BASE_URL}/200?type=xml
{BASE_URL}/200?type=html
```

**Custom headers:**
```
{BASE_URL}/200?header-X-Custom-Header=my-value
```

**Redirect (3xx codes):**
```
{BASE_URL}/301?location=https://example.com
{BASE_URL}/302?location=https://google.com
```

**Large response:**
```
{BASE_URL}/200?size=5000
```

### Special Endpoints

```
{BASE_URL}/                  # Scalar API Documentation UI
{BASE_URL}/info              # List all endpoints and features
{BASE_URL}/random            # Random status code
{BASE_URL}/random?codes=200,500,503   # Random from subset
{BASE_URL}/health            # Health check
{BASE_URL}/ping              # Simple ping (returns "pong")
{BASE_URL}/metrics           # Request metrics
{BASE_URL}/logs              # Recent request logs
{BASE_URL}/inspect           # Inspect your request details
{BASE_URL}/scenarios         # List test scenarios
{BASE_URL}/scenario/flaky-api   # Run a test scenario
```

---

## Scalar UI Examples

1. Navigate to `{BASE_URL}/` in your browser to open the Scalar API documentation.
2. Explore available endpoints in the left sidebar.
3. Click on any endpoint to expand it.
4. Click **"Try it"** to open the request builder.
5. Modify parameters as needed and click **"Send"**.

### Tips for Scalar UI

- Use the **Query Parameters** section to add `delay`, `body`, `type`, etc.
- Switch HTTP methods (GET, POST, PUT, PATCH, DELETE) using the method dropdown.
- Add request body for POST/PUT/PATCH requests—it will be echoed back.
- View response headers, status code, and timing in the response panel.

---

## curl Examples

### Basic Requests

```bash
# GET request with 200 OK
curl -i {BASE_URL}/200

# GET request with 404 Not Found
curl -i {BASE_URL}/404

# GET request with 500 Internal Server Error
curl -i {BASE_URL}/500
```

### Custom Paths

```bash
# Any path with status code at the end
curl -i {BASE_URL}/api/v1/users/200
curl -i {BASE_URL}/my/custom/webhook/endpoint/201
curl -i {BASE_URL}/testing/integration/503
```

### Different HTTP Methods

```bash
# POST request
curl -i -X POST {BASE_URL}/201

# PUT request
curl -i -X PUT {BASE_URL}/200

# PATCH request
curl -i -X PATCH {BASE_URL}/200

# DELETE request
curl -i -X DELETE {BASE_URL}/200
```

### With Request Body (echoed in response)

```bash
# POST with JSON body
curl -i -X POST {BASE_URL}/201 \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com"}'

# PUT with JSON body
curl -i -X PUT {BASE_URL}/api/users/123/200 \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","role":"admin"}'
```

### Simulating Latency

```bash
# 3-second delay
curl -i "{BASE_URL}/200?delay=3"

# 10-second delay on custom path
curl -i "{BASE_URL}/api/slow-endpoint/504?delay=10"
```

### Custom Response Body

```bash
# Return custom JSON
curl -i "{BASE_URL}/200?body={\"custom\":\"response\",\"items\":[1,2,3]}"

# Return plain text
curl -i "{BASE_URL}/200?body=Hello%20World"
```

### Custom Response Headers

```bash
# Add custom header to response
curl -i "{BASE_URL}/200?header-X-Request-ID=abc123"

# Multiple custom headers
curl -i "{BASE_URL}/200?header-X-Request-ID=abc123&header-X-Trace-ID=xyz789"
```

### Content Type Variations

```bash
# Plain text response
curl -i "{BASE_URL}/200?type=text"

# XML response
curl -i "{BASE_URL}/200?type=xml"

# HTML response
curl -i "{BASE_URL}/200?type=html"
```

### Redirects

```bash
# 301 redirect (follow with -L)
curl -i "{BASE_URL}/301?location=https://example.com"
curl -L "{BASE_URL}/301?location=https://example.com"

# 302 temporary redirect
curl -i "{BASE_URL}/302?location=https://google.com"
```

### Random Status Codes (Chaos Testing)

```bash
# Random from all supported codes
curl -i {BASE_URL}/random

# Random from specific codes
curl -i "{BASE_URL}/random?codes=200,500,503,504"
```

### Test Scenarios

```bash
# List available scenarios
curl -i {BASE_URL}/scenarios

# Run flaky API scenario (different response each call)
curl -i {BASE_URL}/scenario/flaky-api
curl -i {BASE_URL}/scenario/flaky-api
curl -i {BASE_URL}/scenario/flaky-api
```

### Monitoring & Debugging

```bash
# Health check
curl -i {BASE_URL}/health

# Simple ping
curl {BASE_URL}/ping

# View metrics
curl -i {BASE_URL}/metrics

# View recent logs
curl -i {BASE_URL}/logs
curl -i "{BASE_URL}/logs?limit=10"

# Inspect your request
curl -i -X POST {BASE_URL}/inspect \
  -H "Content-Type: application/json" \
  -H "X-Custom: test" \
  -d '{"debug":true}'
```

### Combining Options

```bash
# POST to custom path with delay and custom body
curl -i -X POST "{BASE_URL}/api/webhook/callback/200?delay=2&body={\"received\":true}}"

# GET with delay, custom header, and large response
curl -i "{BASE_URL}/api/data/200?delay=1&header-X-Request-ID=test123&size=1000"
```

---

## Common Use Cases

### Testing Error Handling

```bash
# Test 4xx client errors
curl -i {BASE_URL}/400  # Bad Request
curl -i {BASE_URL}/401  # Unauthorized
curl -i {BASE_URL}/403  # Forbidden
curl -i {BASE_URL}/404  # Not Found
curl -i {BASE_URL}/429  # Too Many Requests

# Test 5xx server errors
curl -i {BASE_URL}/500  # Internal Server Error
curl -i {BASE_URL}/502  # Bad Gateway
curl -i {BASE_URL}/503  # Service Unavailable
curl -i {BASE_URL}/504  # Gateway Timeout
```

### Testing Timeout Handling

```bash
# Simulate slow responses
curl -i "{BASE_URL}/200?delay=5"
curl -i "{BASE_URL}/504?delay=30"  # Max 30 seconds
```

### Testing Retry Logic

```bash
# Use flaky-api scenario to test retries
for i in {1..5}; do curl -s -o /dev/null -w "%{http_code}\n" {BASE_URL}/scenario/flaky-api; done
```

### Mocking Specific API Endpoints

```bash
# Mock a REST API endpoint
curl -i -X GET "{BASE_URL}/api/v1/users/123/200?body={\"id\":123,\"name\":\"John\"}}"

# Mock a webhook callback
curl -i -X POST {BASE_URL}/webhooks/stripe/callback/200 \
  -H "Content-Type: application/json" \
  -d '{"event":"payment.success","amount":100}'
```

---

## Notes

- **CORS**: Enabled for all origins—safe to use from any frontend application.
- **Caching**: Disabled completely—every request gets a fresh response.
- **Request Echo**: All responses include details about your request (method, path, headers, body).
- **Stateless**: Metrics and logs reset on worker cold starts.
- **Max Delay**: 30 seconds.
- **Max Response Size**: 1MB (using `?size=` parameter).
