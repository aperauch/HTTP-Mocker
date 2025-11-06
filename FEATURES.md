# New Features Summary

This document provides a quick reference for all the newly implemented features.

## 1. Custom Response Body
**Query Parameter:** `?body=<json_or_text>`

```bash
curl "http://localhost:8787/200?body={\"custom\":\"data\"}"
curl "http://localhost:8787/400?body=Custom error message"
```

## 2. Custom Headers
**Query Parameter:** `?header-<name>=<value>`

```bash
curl "http://localhost:8787/200?header-X-Request-ID=abc123"
curl "http://localhost:8787/200?header-X-Rate-Limit=100&header-X-Custom=value"
```

## 3. Response Size Control
**Query Parameter:** `?size=<bytes>`

```bash
curl "http://localhost:8787/200?size=1000"     # 1KB
curl "http://localhost:8787/200?size=100000"   # 100KB
curl "http://localhost:8787/200?size=1000000"  # 1MB (max)
```

## 4. Content-Type Variations
**Query Parameter:** `?type=<text|xml|html>`

```bash
curl "http://localhost:8787/200?type=text"
curl "http://localhost:8787/500?type=xml"
curl "http://localhost:8787/404?type=html"
```

## 5. Random Status Codes
**Endpoint:** `/random`

```bash
curl http://localhost:8787/random
curl "http://localhost:8787/random?codes=200,500,503"
```

## 6. Request Body Echo
Automatic for POST, PUT, PATCH requests.

```bash
curl -X POST http://localhost:8787/201 \
  -H "Content-Type: application/json" \
  -d '{"test":"data"}'
```

Response includes `request.body` field with the sent data.

## 7. Redirect Support
**Query Parameter:** `?location=<url>` (for 3xx codes)

```bash
curl -L "http://localhost:8787/301"
curl -L "http://localhost:8787/302?location=https://github.com"
```

## 8. Structured Test Scenarios
**Endpoint:** `/scenario/<name>`

Available scenarios:
- `flaky-api` - Intermittent failures
- `rate-limited` - Rate limiting simulation
- `gradual-failure` - Service degradation
- `slow-then-fast` - Recovery simulation
- `auth-flow` - Authentication states
- `maintenance` - Maintenance mode
- `partial-outage` - Mixed results
- `gateway-issues` - Gateway errors

```bash
curl http://localhost:8787/scenario/flaky-api
curl http://localhost:8787/scenarios  # List all
```

## 9. Health Checks
**Endpoints:** `/health` and `/ping`

```bash
curl http://localhost:8787/health
curl http://localhost:8787/ping
```

## 10. Metrics & Logs
**Endpoints:** `/metrics` and `/logs`

Monitor API usage with in-memory metrics and request logs.

```bash
# View all metrics
curl http://localhost:8787/metrics

# View recent logs
curl http://localhost:8787/logs

# Limit log results
curl "http://localhost:8787/logs?limit=100"

# Filter by timestamp
curl "http://localhost:8787/logs?since=2024-01-01T00:00:00Z"
```

**Metrics tracked:**
- Total requests
- Requests by status code
- Requests by endpoint
- Requests by HTTP method
- Uptime

**Note:** Data is stored in-memory and resets on cold starts (stateless).

## 11. Interactive API Documentation
**Endpoints:** `/` (root) and `/openapi.json`

Full OpenAPI 3.0 specification with interactive Swagger UI at the root path.

```bash
# Visit Swagger UI in browser (root path)
http://localhost:8787/

# Get API info as JSON
curl http://localhost:8787/info

# Get OpenAPI spec
curl http://localhost:8787/openapi.json
```

**Features:**
- 📖 Complete endpoint documentation
- 🧪 Interactive request testing
- 📋 Try all endpoints from browser
- 🎯 See request/response examples
- 🔍 Browse all parameters and schemas

## Combining Features

All query parameters can be combined:

```bash
# Delayed custom response with custom headers
curl "http://localhost:8787/200?delay=2&body={\"status\":\"ok\"}&header-X-Custom=test"

# Large XML response with delay
curl "http://localhost:8787/500?type=xml&size=5000&delay=1"

# Random error with custom header
curl "http://localhost:8787/random?codes=500,502,503&header-X-Test=chaos"
```

## Testing Examples

### Test Retry Logic
```bash
# Call flaky-api scenario multiple times
for i in {1..10}; do curl http://localhost:8787/scenario/flaky-api; echo; done
```

### Test Timeout Handling
```bash
# 5 second delay
curl "http://localhost:8787/504?delay=5"
```

### Test Large Payloads
```bash
# 500KB response
curl "http://localhost:8787/200?size=500000" > /dev/null
```

### Chaos Testing
```bash
# Random errors only
while true; do curl "http://localhost:8787/random?codes=500,502,503,504"; sleep 1; done
```
