# Swagger/OpenAPI Documentation

This API includes full OpenAPI 3.0 specification and interactive Swagger UI documentation.

## Accessing the Documentation

### Swagger UI (Interactive)
Visit the interactive documentation in your browser at the root path:

**Local Development:**
```
http://localhost:5174/
```

**Cloudflare Workers (Default):**
```
https://http-mock-worker.aperauch.workers.dev/
```

**Custom Domains (When Configured):**
```
https://mock.aperauch.com/
https://tester.gocf.pro/
```

**Features:**
- 📖 Browse all endpoints with descriptions
- 🧪 Test endpoints directly from the browser
- 📋 View request/response schemas
- 🎯 See examples for all parameters
- 🔍 Explore authentication and headers
- 🌐 **Automatic URL detection** - the server dropdown in Swagger UI always shows the current URL

### OpenAPI Specification (JSON)
Get the raw OpenAPI spec:

```bash
curl http://localhost:5174/openapi.json
```

Or visit in browser:
```
http://localhost:5174/openapi.json
```

## What's Documented

### Endpoints Covered
- **Status Codes** - All 45+ HTTP status code endpoints (200, 404, 500, etc.)
- **Random** - Random status code generation
- **Scenarios** - Structured test sequences
- **Health Checks** - `/health` and `/ping`
- **Monitoring** - `/metrics` and `/logs`
- **Root** - API information at `/`

### Query Parameters Documented
- `delay` - Artificial delay in seconds
- `body` - Custom response body
- `size` - Response size control
- `type` - Content-type variation (text/xml/html)
- `location` - Redirect URL for 3xx codes
- `header-*` - Custom header injection
- `codes` - Random code filtering

### HTTP Methods
All endpoints document support for:
- GET
- POST (with request body)
- PUT
- PATCH
- DELETE

## Using Swagger UI

### Try an Endpoint

1. **Open Swagger UI** at `/` (root path)
2. **Select an endpoint** (e.g., GET `/200`)
3. **Click "Try it out"**
4. **Fill in parameters** (optional):
   - `delay`: 2
   - `body`: {"test":"data"}
   - `header-X-Custom`: myvalue
5. **Click "Execute"**
6. **View the response** including status code, headers, and body

### Test Different Status Codes

```
# In Swagger UI, select any endpoint like:
GET /{statusCode}

# Enter statusCode: 404
# Click "Try it out" then "Execute"
# You'll get a 404 response with full details
```

### Test Custom Features

```
# In the GET /{statusCode} endpoint:
statusCode: 200
delay: 3
body: {"custom":"response"}
size: 1000

# Execute to see delayed, large custom response
```

## Integration with Development Tools

### Import into Postman
1. Copy the OpenAPI spec URL: `http://localhost:5174/openapi.json`
2. In Postman: Import > Link
3. Paste the URL
4. All endpoints will be imported with examples

### Import into Insomnia
1. Click "Create" > "Import From"
2. Select "URL"
3. Paste: `http://localhost:5174/openapi.json`
4. All endpoints imported

### Use with Code Generators

Generate client libraries in any language:

```bash
# Install OpenAPI Generator
npm install -g @openapitools/openapi-generator-cli

# Generate TypeScript client
openapi-generator-cli generate \
  -i http://localhost:5174/openapi.json \
  -g typescript-fetch \
  -o ./generated-client

# Generate Python client
openapi-generator-cli generate \
  -i http://localhost:5174/openapi.json \
  -g python \
  -o ./python-client
```

## Customizing the Spec

The OpenAPI specification is defined in `src/openapi-spec.ts`.

### Adding a New Endpoint

```typescript
// In src/openapi-spec.ts, add to paths:
'/my-endpoint': {
  get: {
    tags: ['Custom'],
    summary: 'My custom endpoint',
    description: 'Does something cool',
    responses: {
      '200': {
        description: 'Success',
        content: {
          'application/json': {
            schema: { type: 'object' }
          }
        }
      }
    }
  }
}
```

### Updating Metadata

```typescript
// Update info section in src/openapi-spec.ts
info: {
  title: 'Your API Name',
  version: '2.0.0',
  description: 'Your description',
  contact: {
    email: 'support@yourdomain.com'
  }
}
```

### Adding Tags

```typescript
tags: [
  { name: 'NewCategory', description: 'New endpoint category' }
]
```

## Deployment

### Automatic URL Detection

The OpenAPI spec automatically detects the current request URL, so **no configuration is needed**. Whether you're accessing:
- `http://localhost:5174`
- `https://http-mock-worker.aperauch.workers.dev`
- `https://mock.aperauch.com` (custom domain)

The Swagger UI server dropdown will always show the correct URL.

### Setting Up a Custom Domain

To use a custom domain with your Cloudflare Worker:

1. **In Cloudflare Dashboard:**
   - Go to Workers & Pages
   - Select your worker: `http-mock-worker`
   - Click "Triggers" tab
   - Under "Custom Domains", click "Add Custom Domain"
   - Enter your domain (e.g., `mock.aperauch.com`)
   - Cloudflare will automatically configure DNS

2. **Or via Wrangler:**
   ```bash
   npx wrangler deploy
   npx wrangler custom-domains add mock.aperauch.com --worker http-mock-worker
   ```

3. **Access Your API:**
   ```
   https://mock.aperauch.com/
   ```

The Swagger UI will automatically detect and use this URL!

## Benefits

### For Development
- ✅ Self-documenting API
- ✅ Interactive testing without cURL
- ✅ Instant validation of changes
- ✅ Share with team members easily

### For Integration
- ✅ Generate client libraries automatically
- ✅ Import into API testing tools
- ✅ Contract testing with OpenAPI validators
- ✅ Validate responses against schema

### For Documentation
- ✅ Always up-to-date
- ✅ Interactive examples
- ✅ Searchable and organized
- ✅ Professional appearance

## Testing the Documentation

The test suite includes validation for:

```bash
# Run tests
npm run test

# Specific tests:
✅ OpenAPI spec endpoint works
✅ Swagger UI endpoint returns HTML
```

## Troubleshooting

### Swagger UI not loading
- Ensure dev server is running: `npm run dev`
- Check browser console for errors
- Verify `/openapi.json` returns valid JSON

### Endpoints not appearing
- Check `src/openapi-spec.ts` for syntax errors
- Ensure endpoint is added to `paths` object
- Restart dev server

### Can't execute requests
- CORS is enabled by default
- Check network tab for request details
- Verify endpoint actually exists in `src/index.tsx`

## Resources

- [OpenAPI Specification](https://swagger.io/specification/)
- [Swagger UI Documentation](https://swagger.io/tools/swagger-ui/)
- [@hono/swagger-ui](https://github.com/honojs/middleware/tree/main/packages/swagger-ui)
- [OpenAPI Generator](https://openapi-generator.tech/)
