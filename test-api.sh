#!/bin/bash

# Simple bash script to test API endpoints
# Usage: ./test-api.sh [base_url]
# Example: ./test-api.sh http://localhost:5174

BASE_URL="${1:-http://localhost:5174}"
PASSED=0
FAILED=0

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "\n${BLUE}🧪 Testing HTTP Status Code Mock API: ${BASE_URL}${NC}\n"

test_endpoint() {
  local name="$1"
  local url="$2"
  local expected_status="${3:-200}"
  local method="${4:-GET}"
  local data="${5:-}"
  
  if [ -n "$data" ]; then
    response=$(curl -s -w "\n%{http_code}" -X "$method" -H "Content-Type: application/json" -d "$data" "$BASE_URL$url")
  else
    response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$url")
  fi
  
  status=$(echo "$response" | tail -n 1)
  body=$(echo "$response" | sed '$d')
  
  if [ "$status" -eq "$expected_status" ]; then
    echo -e "${GREEN}✅ $name${NC}"
    ((PASSED++))
  else
    echo -e "${RED}❌ $name (expected $expected_status, got $status)${NC}"
    ((FAILED++))
  fi
}

test_any_status() {
  local name="$1"
  local url="$2"
  local method="${3:-GET}"
  
  response=$(curl -s -w "\n%{http_code}" -X "$method" "$BASE_URL$url")
  status=$(echo "$response" | tail -n 1)
  
  # Accept any valid HTTP status code (200-599)
  if [ "$status" -ge 200 ] && [ "$status" -lt 600 ]; then
    echo -e "${GREEN}✅ $name${NC}"
    ((PASSED++))
  else
    echo -e "${RED}❌ $name (got invalid status $status)${NC}"
    ((FAILED++))
  fi
}

# Documentation endpoints
test_endpoint "Root returns Swagger UI" "/" 200
test_endpoint "Info endpoint works" "/info" 200

# Basic status codes
test_endpoint "GET /200 returns 200" "/200" 200
test_endpoint "GET /404 returns 404" "/404" 404
test_endpoint "GET /500 returns 500" "/500" 500

# Different methods
test_endpoint "POST /201 works" "/201" 201 "POST"
test_endpoint "PUT /200 works" "/200" 200 "PUT"
test_endpoint "DELETE /204 works" "/204" 204 "DELETE"

# Features
test_endpoint "Delay works" "/200?delay=0.5" 200
test_endpoint "Custom body works" "/200?body=test" 200
test_endpoint "Custom header works" "/200?header-X-Test=value" 200
test_endpoint "Response size works" "/200?size=100" 200
test_endpoint "Text type works" "/200?type=text" 200
test_endpoint "XML type works" "/200?type=xml" 200
test_endpoint "HTML type works" "/200?type=html" 200
test_endpoint "Redirect works" "/301?location=https://example.com" 301

# Special endpoints
test_any_status "Random endpoint works" "/random" "GET"
test_any_status "Scenario endpoint works" "/scenario/flaky-api" "GET"
test_endpoint "Scenarios list works" "/scenarios" 200
test_endpoint "Health endpoint works" "/health" 200
test_endpoint "Ping endpoint works" "/ping" 200
test_endpoint "Metrics endpoint works" "/metrics" 200
test_endpoint "Logs endpoint works" "/logs" 200
test_endpoint "OpenAPI spec works" "/openapi.json" 200

# Request body echo
test_endpoint "Body echo works" "/201" 201 "POST" '{"test":"data"}'

# Summary
echo -e "\n=================================================="
echo -e "${GREEN}✅ Passed: $PASSED${NC}"
echo -e "${RED}❌ Failed: $FAILED${NC}"
echo -e "📊 Total:  $((PASSED + FAILED))"
echo -e "==================================================\n"

if [ $FAILED -gt 0 ]; then
  exit 1
fi
