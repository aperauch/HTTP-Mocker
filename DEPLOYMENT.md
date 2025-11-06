# Deployment Guide

## Quick Deploy

```bash
npm run deploy
```

Your worker will be deployed to:
```
https://http-mock-worker.aperauch.workers.dev
```

## Dynamic URL Detection

The API **automatically adapts to any URL** it's accessed from. No configuration needed!

### How It Works

The OpenAPI specification dynamically detects the base URL from incoming requests:
- Local dev: `http://localhost:5174`
- Workers.dev: `https://http-mock-worker.aperauch.workers.dev`
- Custom domain: `https://mock.aperauch.com`

The Swagger UI server dropdown will always show the **current URL**, making it easy to test endpoints in any environment.

## Custom Domain Setup

### Option 1: Cloudflare Dashboard

1. Go to **Workers & Pages** in your Cloudflare dashboard
2. Select your worker: `http-mock-worker`
3. Click the **Triggers** tab
4. Under **Custom Domains**, click **Add Custom Domain**
5. Enter your domain (e.g., `mock.aperauch.com` or `tester.gocf.pro`)
6. Click **Add Custom Domain**

Cloudflare will automatically:
- Configure DNS records
- Provision SSL certificate
- Route traffic to your worker

### Option 2: Wrangler CLI

```bash
# Deploy your worker
npm run deploy

# Add custom domain
npx wrangler custom-domains add mock.aperauch.com

# List all custom domains
npx wrangler custom-domains list

# Remove a custom domain
npx wrangler custom-domains remove mock.aperauch.com
```

### Verify Custom Domain

Once configured, access your API at:

```bash
# Swagger UI
https://mock.aperauch.com/

# API info
curl https://mock.aperauch.com/info

# Test endpoint
curl https://mock.aperauch.com/200
```

The Swagger UI will automatically use `https://mock.aperauch.com` as the base URL!

## Environment-Specific Testing

### Local Development

```bash
# Start dev server
npm run dev

# Test locally
npm run test:dev

# Access Swagger UI
open http://localhost:5174/
```

### Production Testing

```bash
# Test against production
API_URL=https://http-mock-worker.aperauch.workers.dev npm run test

# Or with custom domain
API_URL=https://mock.aperauch.com npm run test
```

## Multiple Deployments

You can deploy the same worker to multiple environments:

### Staging Environment

```jsonc
// wrangler.staging.jsonc
{
  "name": "http-mock-worker-staging",
  "compatibility_date": "2025-08-03",
  "main": "./src/index.tsx"
}
```

```bash
npx wrangler deploy --config wrangler.staging.jsonc
```

### Production Environment

```bash
npx wrangler deploy --config wrangler.jsonc
```

Each deployment gets its own URL and can have its own custom domain.

## Monitoring Production

### View Logs

```bash
# Live tail logs
npx wrangler tail

# Filter by status
npx wrangler tail --status=error
```

### Check Metrics

```bash
# Via API
curl https://http-mock-worker.aperauch.workers.dev/metrics

# In Cloudflare Dashboard
# Workers & Pages > http-mock-worker > Metrics
```

### View Request Logs

```bash
# Recent requests
curl https://http-mock-worker.aperauch.workers.dev/logs

# Last 100 requests
curl https://http-mock-worker.aperauch.workers.dev/logs?limit=100
```

## Rollback

If you need to rollback to a previous version:

```bash
# List deployments
npx wrangler deployments list

# Rollback to specific version
npx wrangler rollback [DEPLOYMENT_ID]
```

## CI/CD Integration

### GitHub Actions

```yaml
name: Deploy to Cloudflare Workers

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Deploy
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
```

### GitLab CI

```yaml
deploy:
  image: node:18
  script:
    - npm ci
    - npm test
    - npm run deploy
  environment:
    name: production
    url: https://http-mock-worker.aperauch.workers.dev
  only:
    - main
```

## Best Practices

### 1. Test Before Deploy

```bash
npm run test:dev  # Test locally first
npm run deploy    # Then deploy
```

### 2. Use Custom Domains for Production

Instead of sharing:
```
https://http-mock-worker.aperauch.workers.dev
```

Use a branded custom domain:
```
https://mock.aperauch.com
```

### 3. Monitor Usage

- Check `/metrics` endpoint regularly
- Set up Cloudflare Analytics
- Monitor error rates in Cloudflare dashboard

### 4. Version Your Deployments

Tag releases in git:
```bash
git tag v1.0.0
git push --tags
```

## Troubleshooting

### Authentication Error

```bash
# Login to Cloudflare
npx wrangler login

# Verify auth
npx wrangler whoami
```

### Custom Domain Not Working

```bash
# Check DNS propagation
dig mock.aperauch.com

# Verify custom domain is added
npx wrangler custom-domains list

# Check worker logs
npx wrangler tail
```

### Swagger UI Not Loading

1. Check `/openapi.json` returns valid JSON
2. Verify base URL is correct
3. Clear browser cache
4. Check browser console for errors

## Performance

### Current Limits (Cloudflare Workers Free Tier)

- **100,000 requests/day**
- **10ms CPU time per request**
- **128MB memory**

This is more than enough for testing and development!

### Upgrade Options

For higher limits:
- Workers Paid: $5/month for 10M requests
- Workers Unbound: Pay-as-you-go for unlimited scale

## Security

### API Tokens

The mock API is **public by default** (no authentication). If you need to restrict access:

1. Add API key validation in middleware
2. Use Cloudflare Access for IP-based restrictions
3. Deploy to a private network

### Rate Limiting

Consider adding rate limiting for public deployments:

```typescript
// Example: Add to src/index.tsx
app.use('*', async (c, next) => {
  // Implement rate limiting logic
  await next()
})
```

## Cost Estimation

**Free Tier:**
- ✅ 100,000 requests/day = FREE
- ✅ Custom domains = FREE
- ✅ SSL certificates = FREE

**Paid Tier ($5/month):**
- ✅ 10,000,000 requests/month
- ✅ Everything in Free tier
- ✅ Priority support

For a mock API, the **free tier is usually sufficient**!
