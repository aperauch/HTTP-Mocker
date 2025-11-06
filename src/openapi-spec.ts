import { SUPPORTED_CODES, STATUS_CODES } from './status-codes'
import { SCENARIOS } from './scenarios'

export const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'HTTP Status Code Mock API',
    version: '1.0.0',
    description: 'A comprehensive mock REST API for testing various HTTP status codes, delays, custom responses, and more. Built with Hono and deployed on Cloudflare Workers.',
    contact: {
      name: 'API Support',
      url: 'https://github.com'
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  servers: [
    {
      url: 'http://localhost:5174',
      description: 'Development server'
    },
    {
      url: 'http://localhost:8787',
      description: 'Alternative dev server'
    }
  ],
  tags: [
    { name: 'Status Codes', description: 'Test various HTTP status codes' },
    { name: 'Special', description: 'Special endpoints like random and scenarios' },
    { name: 'Monitoring', description: 'Health checks, metrics, and logs' },
    { name: 'Information', description: 'API information endpoints' }
  ],
  paths: {
    '/info': {
      get: {
        tags: ['Information'],
        summary: 'API Information',
        description: 'Returns comprehensive API information including all available endpoints, features, and examples',
        responses: {
          '200': {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    description: { type: 'string' },
                    supportedMethods: { type: 'array', items: { type: 'string' } },
                    features: { type: 'object' },
                    totalEndpoints: { type: 'number' },
                    endpoints: { type: 'array' },
                    specialEndpoints: { type: 'object' },
                    examples: { type: 'object' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/{statusCode}': {
      get: {
        tags: ['Status Codes'],
        summary: 'Get specific status code response',
        description: 'Returns a response with the specified HTTP status code. Supports query parameters for customization.',
        parameters: [
          {
            name: 'statusCode',
            in: 'path',
            required: true,
            description: `One of the supported status codes: ${SUPPORTED_CODES.slice(0, 10).join(', ')}, ...`,
            schema: { type: 'integer' }
          },
          {
            name: 'delay',
            in: 'query',
            required: false,
            description: 'Add artificial delay in seconds (max 30s)',
            schema: { type: 'number', example: 2 }
          },
          {
            name: 'body',
            in: 'query',
            required: false,
            description: 'Custom response body (JSON or text)',
            schema: { type: 'string', example: '{"custom":"data"}' }
          },
          {
            name: 'size',
            in: 'query',
            required: false,
            description: 'Response size in bytes (adds padding)',
            schema: { type: 'integer', example: 1000 }
          },
          {
            name: 'type',
            in: 'query',
            required: false,
            description: 'Response content type',
            schema: { type: 'string', enum: ['text', 'xml', 'html'] }
          },
          {
            name: 'location',
            in: 'query',
            required: false,
            description: 'Redirect URL (for 3xx status codes)',
            schema: { type: 'string', example: 'https://example.com' }
          },
          {
            name: 'header-*',
            in: 'query',
            required: false,
            description: 'Custom headers (e.g., header-X-Custom=value)',
            schema: { type: 'string' }
          }
        ],
        responses: {
          '200': {
            description: 'Success response',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/StatusResponse' }
              }
            }
          },
          '4XX': { description: 'Client error' },
          '5XX': { description: 'Server error' }
        }
      },
      post: {
        tags: ['Status Codes'],
        summary: 'POST request to status code endpoint',
        description: 'Same as GET but accepts request body which will be echoed back',
        parameters: [
          {
            name: 'statusCode',
            in: 'path',
            required: true,
            schema: { type: 'integer' }
          }
        ],
        requestBody: {
          description: 'Request body (will be echoed in response)',
          content: {
            'application/json': {
              schema: { type: 'object' }
            }
          }
        },
        responses: {
          '200': {
            description: 'Success',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/StatusResponse' }
              }
            }
          }
        }
      },
      put: {
        tags: ['Status Codes'],
        summary: 'PUT request to status code endpoint',
        parameters: [
          { name: 'statusCode', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          '200': { description: 'Success' }
        }
      },
      patch: {
        tags: ['Status Codes'],
        summary: 'PATCH request to status code endpoint',
        parameters: [
          { name: 'statusCode', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          '200': { description: 'Success' }
        }
      },
      delete: {
        tags: ['Status Codes'],
        summary: 'DELETE request to status code endpoint',
        parameters: [
          { name: 'statusCode', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          '204': { description: 'No Content' }
        }
      }
    },
    '/random': {
      get: {
        tags: ['Special'],
        summary: 'Random status code',
        description: 'Returns a random HTTP status code from all supported codes or a filtered subset',
        parameters: [
          {
            name: 'codes',
            in: 'query',
            required: false,
            description: 'Comma-separated list of status codes to randomly select from',
            schema: { type: 'string', example: '200,500,503' }
          }
        ],
        responses: {
          default: {
            description: 'Random status code response',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/StatusResponse' },
                    {
                      type: 'object',
                      properties: {
                        randomSelection: {
                          type: 'object',
                          properties: {
                            selected: { type: 'integer' },
                            availableCodes: { type: 'array', items: { type: 'integer' } }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      }
    },
    '/scenario/{name}': {
      get: {
        tags: ['Special'],
        summary: 'Structured test scenario',
        description: 'Returns responses following a pre-configured sequence that simulates real-world API behavior patterns',
        parameters: [
          {
            name: 'name',
            in: 'path',
            required: true,
            description: `Scenario name: ${Object.keys(SCENARIOS).join(', ')}`,
            schema: { type: 'string', enum: Object.keys(SCENARIOS) }
          }
        ],
        responses: {
          default: {
            description: 'Scenario response',
            content: {
              'application/json': {
                schema: {
                  allOf: [
                    { $ref: '#/components/schemas/StatusResponse' },
                    {
                      type: 'object',
                      properties: {
                        scenario: {
                          type: 'object',
                          properties: {
                            name: { type: 'string' },
                            description: { type: 'string' },
                            step: { type: 'integer' },
                            totalSteps: { type: 'integer' },
                            sequence: { type: 'array', items: { type: 'integer' } }
                          }
                        }
                      }
                    }
                  ]
                }
              }
            }
          },
          '404': { description: 'Scenario not found' }
        }
      }
    },
    '/scenarios': {
      get: {
        tags: ['Special'],
        summary: 'List all scenarios',
        description: 'Returns a list of all available test scenarios with their descriptions',
        responses: {
          '200': {
            description: 'List of scenarios',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    scenarios: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          endpoint: { type: 'string' },
                          name: { type: 'string' },
                          description: { type: 'string' },
                          sequence: { type: 'array', items: { type: 'integer' } }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/health': {
      get: {
        tags: ['Monitoring'],
        summary: 'Health check',
        description: 'Returns the health status of the API',
        responses: {
          '200': {
            description: 'Healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'healthy' },
                    service: { type: 'string' },
                    timestamp: { type: 'string', format: 'date-time' },
                    uptime: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/ping': {
      get: {
        tags: ['Monitoring'],
        summary: 'Ping endpoint',
        description: 'Simple ping endpoint that returns "pong"',
        responses: {
          '200': {
            description: 'Pong',
            content: {
              'text/plain': {
                schema: { type: 'string', example: 'pong' }
              }
            }
          }
        }
      }
    },
    '/metrics': {
      get: {
        tags: ['Monitoring'],
        summary: 'API metrics',
        description: 'Returns real-time metrics about API usage (in-memory, resets on cold start)',
        responses: {
          '200': {
            description: 'Metrics data',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    service: { type: 'string' },
                    uptime: { type: 'string' },
                    uptimeMs: { type: 'number' },
                    lastReset: { type: 'string', format: 'date-time' },
                    totalRequests: { type: 'integer' },
                    requestsByStatusCode: { type: 'object' },
                    requestsByEndpoint: { type: 'object' },
                    requestsByMethod: { type: 'object' },
                    logsCapacity: {
                      type: 'object',
                      properties: {
                        current: { type: 'integer' },
                        max: { type: 'integer' }
                      }
                    },
                    note: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    },
    '/logs': {
      get: {
        tags: ['Monitoring'],
        summary: 'Request logs',
        description: 'Returns recent request logs (in-memory, max 100 entries)',
        parameters: [
          {
            name: 'limit',
            in: 'query',
            required: false,
            description: 'Maximum number of log entries to return',
            schema: { type: 'integer', default: 50, maximum: 100 }
          },
          {
            name: 'since',
            in: 'query',
            required: false,
            description: 'Filter logs since this timestamp (ISO 8601)',
            schema: { type: 'string', format: 'date-time' }
          }
        ],
        responses: {
          '200': {
            description: 'Log entries',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    logs: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          timestamp: { type: 'string', format: 'date-time' },
                          method: { type: 'string' },
                          path: { type: 'string' },
                          statusCode: { type: 'integer' },
                          duration: { type: 'number' },
                          userAgent: { type: 'string', nullable: true }
                        }
                      }
                    },
                    total: { type: 'integer' },
                    maxCapacity: { type: 'integer' },
                    note: { type: 'string' },
                    params: { type: 'object' }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  components: {
    schemas: {
      StatusResponse: {
        type: 'object',
        properties: {
          code: { type: 'integer', description: 'HTTP status code' },
          message: { type: 'string', description: 'Status message' },
          description: { type: 'string', description: 'Status description' },
          timestamp: { type: 'string', format: 'date-time', description: 'Response timestamp' },
          request: {
            type: 'object',
            description: 'Echo of the incoming request',
            properties: {
              method: { type: 'string' },
              path: { type: 'string' },
              query: { type: 'string', nullable: true },
              body: { type: 'object', nullable: true, description: 'Request body (POST/PUT/PATCH only)' },
              headers: {
                type: 'object',
                properties: {
                  'user-agent': { type: 'string', nullable: true },
                  'content-type': { type: 'string', nullable: true },
                  'accept': { type: 'string', nullable: true },
                  'origin': { type: 'string', nullable: true },
                  'referer': { type: 'string', nullable: true }
                }
              }
            }
          },
          delay: {
            type: 'object',
            nullable: true,
            description: 'Delay information (if delay parameter was used)',
            properties: {
              requested: { type: 'number' },
              actual: { type: 'number' },
              unit: { type: 'string', example: 'seconds' }
            }
          },
          padding: {
            type: 'string',
            nullable: true,
            description: 'Padding characters (if size parameter was used)'
          }
        },
        required: ['code', 'message', 'timestamp', 'request']
      }
    }
  }
}
