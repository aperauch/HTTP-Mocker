export interface Scenario {
  name: string;
  description: string;
  sequence: number[];
}

export const SCENARIOS: Record<string, Scenario> = {
  'flaky-api': {
    name: 'Flaky API',
    description: 'Simulates an unreliable API with intermittent failures',
    sequence: [200, 200, 500, 200, 503, 200, 200, 500]
  },
  'rate-limited': {
    name: 'Rate Limited API',
    description: 'Simulates rate limiting with 429 responses',
    sequence: [200, 200, 200, 429, 429, 429, 200, 200]
  },
  'gradual-failure': {
    name: 'Gradual Failure',
    description: 'API health degrades over time',
    sequence: [200, 200, 201, 500, 502, 503, 503, 503]
  },
  'slow-then-fast': {
    name: 'Slow Then Fast',
    description: 'Initially slow responses that improve',
    sequence: [504, 504, 503, 200, 200, 200, 200, 200]
  },
  'auth-flow': {
    name: 'Authentication Flow',
    description: 'Simulates authentication states',
    sequence: [401, 401, 200, 200, 403, 401, 200, 200]
  },
  'maintenance': {
    name: 'Maintenance Mode',
    description: 'Service in maintenance',
    sequence: [503, 503, 503, 503, 503, 503, 503, 503]
  },
  'partial-outage': {
    name: 'Partial Outage',
    description: 'Some requests succeed, some fail',
    sequence: [200, 500, 200, 502, 200, 503, 200, 500]
  },
  'gateway-issues': {
    name: 'Gateway Issues',
    description: 'Various gateway and proxy errors',
    sequence: [502, 503, 504, 502, 503, 504, 200, 200]
  },
  'signup-flow': {
    name: 'Signup Flow',
    description: 'Simulates a user signup flow with validation errors, success, and conflicts',
    sequence: [400, 400, 201, 200, 409, 200]
  },
  'order-lifecycle': {
    name: 'Order Lifecycle',
    description: 'Simulates an order being created, processed, and completed with intermittent failures',
    sequence: [201, 200, 200, 500, 503, 200, 204]
  },
  'background-job': {
    name: 'Background Job',
    description: 'Simulates polling a long-running background job until completion with a possible failure',
    sequence: [202, 202, 202, 200, 200, 500, 200]
  }
};

// Storage for scenario state (which step we're on)
export const scenarioState: Record<string, number> = {};
