import { Hono } from 'hono'
import type { Context, Handler, MiddlewareHandler } from 'hono'
import { cors } from 'hono/cors'
import { Scalar } from '@scalar/hono-api-reference'
import { STATUS_CODES, SUPPORTED_CODES, StatusCodeInfo } from './status-codes'
import { SCENARIOS, scenarioState } from './scenarios'
import { getOpenApiSpec } from './openapi-spec'

// Declare setTimeout for Cloudflare Workers environment
declare const setTimeout: (callback: () => void, ms: number) => number

// In-memory metrics storage (resets on cold start)
const metrics = {
  totalRequests: 0,
  requestsByCode: {} as Record<number, number>,
  requestsByEndpoint: {} as Record<string, number>,
  requestsByMethod: {} as Record<string, number>,
  startTime: Date.now(),
  lastReset: new Date().toISOString()
}

// In-memory request logs (ring buffer)
interface RequestLog {
  timestamp: string
  method: string
  path: string
  statusCode: number
  duration: number
  userAgent: string | null
}

const requestLogs: RequestLog[] = []
const MAX_LOGS = 100 // Keep last 100 requests

const app = new Hono()

// Enable CORS for all origins and methods
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['*'],
  exposeHeaders: ['*'],
  credentials: true,
  maxAge: 600
}))

// Disable caching completely
app.use('*', async (c, next) => {
  await next()
  c.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  c.header('Pragma', 'no-cache')
  c.header('Expires', '0')
  c.header('Surrogate-Control', 'no-store')
})

// Metrics tracking middleware (skip certain endpoints to avoid recursion)
app.use('*', async (c, next) => {
  const path = c.req.path
  
  // Skip tracking for monitoring and documentation endpoints
  if (path === '/metrics' || path === '/logs' || path === '/' || path === '/openapi.json') {
    await next()
    return
  }
  
  const start = Date.now()
  await next()
  const duration = Date.now() - start
  
  // Update metrics
  metrics.totalRequests++
  
  const statusCode = c.res.status
  metrics.requestsByCode[statusCode] = (metrics.requestsByCode[statusCode] || 0) + 1
  
  metrics.requestsByEndpoint[path] = (metrics.requestsByEndpoint[path] || 0) + 1
  
  const method = c.req.method
  metrics.requestsByMethod[method] = (metrics.requestsByMethod[method] || 0) + 1
  
  // Add to logs (ring buffer)
  requestLogs.push({
    timestamp: new Date().toISOString(),
    method: method,
    path: path,
    statusCode: statusCode,
    duration: duration,
    userAgent: c.req.header('user-agent') || null
  })
  
  // Keep only last MAX_LOGS entries
  if (requestLogs.length > MAX_LOGS) {
    requestLogs.shift()
  }
})

// Helper function to sleep/delay
const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// Response type with optional delay and body
interface StatusResponse {
  code: number
  message: string
  description?: string
  timestamp: string
  request: {
    method: string
    path: string
    query: string | null
    body?: any
    headers: {
      'user-agent': string | null
      'content-type': string | null
      'accept': string | null
      'origin': string | null
      'referer': string | null
    }
  }
  delay?: {
    requested: number
    actual: number
    unit: string
  }
  padding?: string
  randomSelection?: {
    selected: number
    availableCodes: number[]
  }
  scenario?: {
    name: string
    description: string
    step: number
    totalSteps: number
    sequence: number[]
  }
}

// Helper function to create a status response with request echo
const createStatusResponse = async (statusInfo: StatusCodeInfo, c: Context): Promise<StatusResponse> => {
  const url = c.req.url
  const queryString = url.includes('?') ? url.substring(url.indexOf('?')) : null
  
  // Request body echo for POST, PUT, PATCH
  let requestBody = null
  if (['POST', 'PUT', 'PATCH'].includes(c.req.method)) {
    try {
      requestBody = await c.req.json()
    } catch {
      try {
        requestBody = await c.req.text()
      } catch {
        requestBody = null
      }
    }
  }
  
  return {
    code: statusInfo.code,
    message: statusInfo.message,
    description: statusInfo.description,
    timestamp: new Date().toISOString(),
    request: {
      method: c.req.method,
      path: c.req.path,
      query: queryString,
      body: requestBody,
      headers: {
        'user-agent': c.req.header('user-agent') || null,
        'content-type': c.req.header('content-type') || null,
        'accept': c.req.header('accept') || null,
        'origin': c.req.header('origin') || null,
        'referer': c.req.header('referer') || null
      }
    }
  }
}

// API info endpoint - lists all available endpoints
app.all('/info', (c) => {
  const url = c.req.url
  const baseUrl = url.substring(0, url.lastIndexOf('/'))
  const endpoints = SUPPORTED_CODES.map(code => ({
    endpoint: `/${code}`,
    url: `${baseUrl}/${code}`,
    statusCode: code,
    message: STATUS_CODES[code].message
  }))

  return c.json({
    message: 'HTTP Status Code Mock API',
    description: 'Test various HTTP status codes for web applications',
    supportedMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    features: {
      cors: 'Enabled for all origins',
      caching: 'Disabled completely',
      requestEcho: 'All responses include request details and body',
      delaySimulation: 'Add ?delay=<seconds> to any endpoint (max 30s)',
      customBody: 'Add ?body=<json> to return custom response body',
      customHeaders: 'Add ?header-<name>=<value> to inject custom headers',
      responseSize: 'Add ?size=<bytes> to control response size',
      contentType: 'Add ?type=text|xml|html to change content type',
      redirects: 'Add ?location=<url> to 3xx codes for actual redirects',
      randomCodes: 'Use /random or /random?codes=200,500 for chaos testing',
      scenarios: 'Use /scenario/<name> for structured test sequences'
    },
    totalEndpoints: endpoints.length,
    endpoints: endpoints,
    specialEndpoints: {
      docs: `${baseUrl}/`,
      info: `${baseUrl}/info`,
      openapi: `${baseUrl}/openapi.json`,
      random: `${baseUrl}/random`,
      randomSubset: `${baseUrl}/random?codes=200,500,503`,
      scenarios: `${baseUrl}/scenario/{name}`,
      availableScenarios: Object.keys(SCENARIOS),
      health: `${baseUrl}/health`,
      ping: `${baseUrl}/ping`,
      metrics: `${baseUrl}/metrics`,
      logs: `${baseUrl}/logs`
    },
    examples: {
      basicRequest: `${baseUrl}/200`,
      withDelay: `${baseUrl}/500?delay=3`,
      customBody: `${baseUrl}/200?body={\"custom\":\"data\"}`,
      customHeader: `${baseUrl}/200?header-X-Custom=value`,
      largeResponse: `${baseUrl}/200?size=1000`,
      textResponse: `${baseUrl}/200?type=text`,
      redirect: `${baseUrl}/301?location=https://example.com`,
      chaosTest: `${baseUrl}/random`,
      scenario: `${baseUrl}/scenario/flaky-api`
    }
  }, 200)
})

// Generic handler for all status code endpoints
const statusCodeHandler: Handler = async (c) => {
  const path = c.req.path
  const code = parseInt(path.substring(1)) // Remove leading '/'
  
  const statusInfo = STATUS_CODES[code]
  
  if (!statusInfo) {
    return c.json({
      error: 'Not Found',
      message: `Status code ${code} is not supported`,
      supportedCodes: SUPPORTED_CODES
    }, 404)
  }

  // Handle delay parameter for timeout/latency simulation
  const delayParam = c.req.query('delay')
  let actualDelaySeconds = 0
  
  if (delayParam) {
    const delaySeconds = parseFloat(delayParam)
    if (!isNaN(delaySeconds) && delaySeconds > 0) {
      actualDelaySeconds = Math.min(delaySeconds, 30)
      await sleep(actualDelaySeconds * 1000)
    }
  }

  // Handle custom headers
  const queryParams = c.req.query()
  for (const [key, value] of Object.entries(queryParams)) {
    if (key.startsWith('header-')) {
      const headerName = key.replace('header-', '')
      c.header(headerName, value)
    }
  }

  // Handle redirect for 3xx codes
  if (code >= 300 && code < 400) {
    const location = c.req.query('location') || 'https://example.com'
    c.header('Location', location)
    return c.body(null, statusInfo.code)
  }

  // Handle custom response body
  const customBody = c.req.query('body')
  if (customBody) {
    try {
      return c.json(JSON.parse(customBody), statusInfo.code)
    } catch {
      return c.text(customBody, statusInfo.code)
    }
  }

  // Handle content-type variation
  const contentType = c.req.query('type')
  if (contentType) {
    switch (contentType.toLowerCase()) {
      case 'text':
        return c.text(`${statusInfo.code} ${statusInfo.message}`, statusInfo.code)
      case 'xml':
        c.header('Content-Type', 'application/xml')
        return c.body(
          `<?xml version="1.0" encoding="UTF-8"?><response><code>${statusInfo.code}</code><message>${statusInfo.message}</message></response>`,
          statusInfo.code
        )
      case 'html':
        return c.html(
          `<!DOCTYPE html><html><head><title>${statusInfo.code}</title></head><body><h1>${statusInfo.code} ${statusInfo.message}</h1><p>${statusInfo.description || ''}</p></body></html>`,
          statusInfo.code
        )
    }
  }

  const response = await createStatusResponse(statusInfo, c)
  
  // Include delay info in response if delay was applied
  if (actualDelaySeconds > 0) {
    response.delay = {
      requested: parseFloat(delayParam!),
      actual: actualDelaySeconds,
      unit: 'seconds'
    }
  }

  // Handle response size control
  const sizeParam = c.req.query('size')
  if (sizeParam) {
    const size = parseInt(sizeParam)
    if (!isNaN(size) && size > 0) {
      response.padding = 'x'.repeat(Math.min(size, 1000000)) // Cap at 1MB
    }
  }

  // 204 No Content and 205 Reset Content must not have a body
  if (code === 204 || code === 205) {
    return c.body(null, statusInfo.code)
  }

  return c.json(response, statusInfo.code)
}

// Helper function to get base URL from request
const getBaseUrl = (c: Context): string => {
  const url = c.req.url
  // Extract protocol, host, and port from the full URL
  const urlParts = url.match(/^(https?:\/\/[^\/]+)/)
  return urlParts ? urlParts[1] : 'http://localhost:5174'
}

// OpenAPI spec endpoint
app.get('/openapi.json', (c) => {
  const baseUrl = getBaseUrl(c)
  const spec = getOpenApiSpec(baseUrl)
  return c.json(spec)
})

// API documentation UI endpoint (root path) using Scalar
app.get('/', Scalar({
  url: '/openapi.json',
  pageTitle: 'HTTP Status Code Mock API',
  theme: 'solarized'
}))

// Metrics endpoint
app.get('/metrics', (c) => {
  const uptimeMs = Date.now() - metrics.startTime
  const uptimeSeconds = Math.floor(uptimeMs / 1000)
  const uptimeMinutes = Math.floor(uptimeSeconds / 60)
  const uptimeHours = Math.floor(uptimeMinutes / 60)
  
  const uptimeFormatted = uptimeHours > 0 
    ? `${uptimeHours}h ${uptimeMinutes % 60}m ${uptimeSeconds % 60}s`
    : uptimeMinutes > 0
    ? `${uptimeMinutes}m ${uptimeSeconds % 60}s`
    : `${uptimeSeconds}s`
  
  return c.json({
    service: 'HTTP Status Code Mock API',
    uptime: uptimeFormatted,
    uptimeMs: uptimeMs,
    lastReset: metrics.lastReset,
    totalRequests: metrics.totalRequests,
    requestsByStatusCode: metrics.requestsByCode,
    requestsByEndpoint: metrics.requestsByEndpoint,
    requestsByMethod: metrics.requestsByMethod,
    logsCapacity: {
      current: requestLogs.length,
      max: MAX_LOGS
    },
    note: 'Metrics reset on worker cold start (stateless)'
  })
})

// Logs endpoint
app.get('/logs', (c) => {
  const limitParam = c.req.query('limit')
  const limit = limitParam ? Math.min(parseInt(limitParam), MAX_LOGS) : 50
  
  const sinceParam = c.req.query('since')
  let logs = requestLogs
  
  // Filter by timestamp if provided
  if (sinceParam) {
    const sinceDate = new Date(sinceParam)
    if (!isNaN(sinceDate.getTime())) {
      logs = logs.filter(log => new Date(log.timestamp) >= sinceDate)
    }
  }
  
  return c.json({
    logs: logs.slice(-limit),
    total: logs.length,
    maxCapacity: MAX_LOGS,
    note: 'Logs reset on worker cold start (stateless)',
    params: {
      limit: limit,
      since: sinceParam || null
    }
  })
})

// Health check endpoints
app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    service: 'HTTP Status Code Mock API',
    timestamp: new Date().toISOString(),
    uptime: 'N/A (stateless)'
  })
})

app.get('/ping', (c) => {
  return c.text('pong')
})

// Debug endpoint to verify URL and protocol handling
app.get('/debug-url', (c) => {
  const fullUrl = c.req.url
  const cfVisitor = c.req.header('cf-visitor')
  
  // Parse URL manually
  const protocolMatch = fullUrl.match(/^(https?):\/\//)
  const protocol = protocolMatch ? protocolMatch[1] : 'unknown'
  const hostMatch = fullUrl.match(/^https?:\/\/([^\/]+)/)
  const host = hostMatch ? hostMatch[1] : 'unknown'
  
  return c.json({
    fullUrl: fullUrl,
    protocol: protocol,
    host: host,
    path: c.req.path,
    method: c.req.method,
    headers: {
      'x-forwarded-proto': c.req.header('x-forwarded-proto'),
      'cf-visitor': cfVisitor,
      'cf-ray': c.req.header('cf-ray'),
      'cf-connecting-ip': c.req.header('cf-connecting-ip')
    },
    analysis: {
      protocolFromUrl: protocol,
      isHttps: protocol === 'https',
      isHttp: protocol === 'http',
      protocolMatchesForwardedHeader: protocol === c.req.header('x-forwarded-proto')
    }
  })
})

// Request inspector endpoint - returns detailed request information for debugging
app.all('/inspect', async (c) => {
  // Capture headers as a plain object
  const headers: Record<string, string> = {}
  c.req.raw.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value
  })

  // Best-effort body parsing
  let body: unknown = null
  try {
    body = await c.req.json()
  } catch {
    try {
      const text = await c.req.text()
      body = text.length > 0 ? text : null
    } catch {
      body = null
    }
  }

  const cfRay = c.req.header('cf-ray')

  return c.json({
    timestamp: new Date().toISOString(),
    method: c.req.method,
    path: c.req.path,
    url: c.req.url,
    query: c.req.query(),
    headers,
    body,
    cf: {
      connectingIp: c.req.header('cf-connecting-ip') || null,
      ray: cfRay || null,
      colo: cfRay && cfRay.includes('-') ? cfRay.split('-')[1] : null,
      country: c.req.header('cf-ipcountry') || null
    }
  })
})

// Random status code endpoint
app.all('/random', async (c) => {
  const codesParam = c.req.query('codes')
  let availableCodes = SUPPORTED_CODES
  
  if (codesParam) {
    const customCodes = codesParam.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n))
    if (customCodes.length > 0) {
      availableCodes = customCodes.filter(code => STATUS_CODES[code])
    }
  }
  
  if (availableCodes.length === 0) {
    return c.json({
      error: 'Bad Request',
      message: 'No valid status codes provided'
    }, 400)
  }
  
  const randomCode = availableCodes[Math.floor(Math.random() * availableCodes.length)]
  const statusInfo = STATUS_CODES[randomCode]
  
  const response = await createStatusResponse(statusInfo, c)
  response.randomSelection = {
    selected: randomCode,
    availableCodes: availableCodes
  }
  
  return c.json(response, statusInfo.code)
})

// Scenario endpoints
app.all('/scenario/:name', async (c) => {
  const scenarioName = c.req.param('name')
  const scenario = SCENARIOS[scenarioName]
  
  if (!scenario) {
    return c.json({
      error: 'Not Found',
      message: `Scenario '${scenarioName}' not found`,
      availableScenarios: Object.keys(SCENARIOS).map(key => ({
        name: key,
        description: SCENARIOS[key].description
      }))
    }, 404)
  }
  
  // Initialize or get current step
  if (scenarioState[scenarioName] === undefined) {
    scenarioState[scenarioName] = 0
  }
  
  // Get current code and advance to next
  const currentStep = scenarioState[scenarioName]
  const code = scenario.sequence[currentStep]
  scenarioState[scenarioName] = (currentStep + 1) % scenario.sequence.length
  
  const statusInfo = STATUS_CODES[code]
  const response = await createStatusResponse(statusInfo, c)
  response.scenario = {
    name: scenario.name,
    description: scenario.description,
    step: currentStep + 1,
    totalSteps: scenario.sequence.length,
    sequence: scenario.sequence
  }
  
  return c.json(response, statusInfo.code)
})

// List all scenarios
app.get('/scenarios', (c) => {
  return c.json({
    scenarios: Object.entries(SCENARIOS).map(([key, scenario]) => ({
      endpoint: `/scenario/${key}`,
      name: scenario.name,
      description: scenario.description,
      sequence: scenario.sequence
    }))
  })
})

// Register all endpoints with all HTTP methods
SUPPORTED_CODES.forEach(code => {
  const path = `/${code}`
  app.get(path, statusCodeHandler)
  app.post(path, statusCodeHandler)
  app.put(path, statusCodeHandler)
  app.patch(path, statusCodeHandler)
  app.delete(path, statusCodeHandler)
})

// Catch-all for dynamic paths - extract status code from last path segment
app.all('*', async (c) => {
  const path = c.req.path
  const segments = path.split('/').filter(s => s.length > 0)
  const lastSegment = segments[segments.length - 1]
  const code = parseInt(lastSegment)
  
  // Check if last segment is a valid status code
  if (!isNaN(code) && STATUS_CODES[code]) {
    const statusInfo = STATUS_CODES[code]
    
    // Handle delay parameter for timeout/latency simulation
    const delayParam = c.req.query('delay')
    let actualDelaySeconds = 0
    
    if (delayParam) {
      const delaySeconds = parseFloat(delayParam)
      if (!isNaN(delaySeconds) && delaySeconds > 0) {
        actualDelaySeconds = Math.min(delaySeconds, 30)
        await sleep(actualDelaySeconds * 1000)
      }
    }

    // Handle custom headers
    const queryParams = c.req.query()
    for (const [key, value] of Object.entries(queryParams)) {
      if (key.startsWith('header-')) {
        const headerName = key.replace('header-', '')
        c.header(headerName, value)
      }
    }

    // Handle redirect for 3xx codes
    if (code >= 300 && code < 400) {
      const location = c.req.query('location') || 'https://example.com'
      c.header('Location', location)
      return c.body(null, statusInfo.code)
    }

    // Handle custom response body
    const customBody = c.req.query('body')
    if (customBody) {
      try {
        return c.json(JSON.parse(customBody), statusInfo.code)
      } catch {
        return c.text(customBody, statusInfo.code)
      }
    }

    // Handle content-type variation
    const contentType = c.req.query('type')
    if (contentType) {
      switch (contentType.toLowerCase()) {
        case 'text':
          return c.text(`${statusInfo.code} ${statusInfo.message}`, statusInfo.code)
        case 'xml':
          c.header('Content-Type', 'application/xml')
          return c.body(
            `<?xml version="1.0" encoding="UTF-8"?><response><code>${statusInfo.code}</code><message>${statusInfo.message}</message></response>`,
            statusInfo.code
          )
        case 'html':
          return c.html(
            `<!DOCTYPE html><html><head><title>${statusInfo.code}</title></head><body><h1>${statusInfo.code} ${statusInfo.message}</h1><p>${statusInfo.description || ''}</p></body></html>`,
            statusInfo.code
          )
      }
    }

    const response = await createStatusResponse(statusInfo, c)
    
    // Include delay info in response if delay was applied
    if (actualDelaySeconds > 0) {
      response.delay = {
        requested: parseFloat(delayParam!),
        actual: actualDelaySeconds,
        unit: 'seconds'
      }
    }

    // Handle response size control
    const sizeParam = c.req.query('size')
    if (sizeParam) {
      const size = parseInt(sizeParam)
      if (!isNaN(size) && size > 0) {
        response.padding = 'x'.repeat(Math.min(size, 1000000)) // Cap at 1MB
      }
    }

    // 204 No Content and 205 Reset Content must not have a body
    if (code === 204 || code === 205) {
      return c.body(null, statusInfo.code)
    }

    return c.json(response, statusInfo.code)
  }
  
  // Not a valid code - return 404 with helpful message
  const examplePath = path.endsWith('/') ? `${path}200` : `${path}/200`
  return c.json({
    error: 'Not Found',
    code: 404,
    message: 'No valid HTTP status code found in this path',
    hint: 'Append a valid HTTP status code to your path to get a mock response',
    example: {
      yourPath: path,
      suggestedPath: examplePath,
      description: `Request ${examplePath} to receive a 200 OK response`
    },
    supportedCodes: SUPPORTED_CODES,
    documentation: 'Visit / to see all available endpoints and features'
  }, 404)
})

export default app
