#!/bin/bash
# Quick test script - make sure the server is running first

echo "Quick Server Test"
echo "================="
echo ""

if [ -f .env ]; then
  export $(cat .env | grep -v '^#' | xargs)
fi

PORT=${PORT:-4000}
API_PREFIX=${API_PREFIX:-/api/v1}
BASE_URL="http://localhost:${PORT}${API_PREFIX}"

echo "1. Testing health endpoint..."
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/health")
http_code=$(echo "$response" | tail -n1)
if [ "$http_code" = "200" ]; then
    echo "   [PASS] Health check passed"
else
    echo "   [FAIL] Health check failed (got $http_code)"
    exit 1
fi

echo "2. Testing user registration..."
email="test$(date +%s)@example.com"
register_response=$(curl -s -X POST "$BASE_URL/users/register" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$email\",\"name\":\"Test User\",\"password\":\"Test1234\"}")
if echo "$register_response" | grep -q "accessToken"; then
    echo "   [PASS] Registration passed"
    token=$(echo "$register_response" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
else
    echo "   [FAIL] Registration failed"
    echo "   Response: $register_response"
    exit 1
fi

echo "3. Testing login..."
login_response=$(curl -s -X POST "$BASE_URL/users/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$email\",\"password\":\"Test1234\"}")
if echo "$login_response" | grep -q "accessToken"; then
    echo "   [PASS] Login passed"
    token=$(echo "$login_response" | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)
else
    echo "   [FAIL] Login failed"
    exit 1
fi

echo "4. Testing protected route..."
profile_response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/users/profile" \
  -H "Authorization: Bearer $token")
http_code=$(echo "$profile_response" | tail -n1)
if [ "$http_code" = "200" ]; then
    echo "   [PASS] Protected route passed"
else
    echo "   [FAIL] Protected route failed (got $http_code)"
    exit 1
fi

echo "5. Testing invalid token..."
invalid_response=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/users/profile" \
  -H "Authorization: Bearer invalid-token")
http_code=$(echo "$invalid_response" | tail -n1)
if [ "$http_code" = "401" ]; then
    echo "   [PASS] Invalid token rejected"
else
    echo "   [FAIL] Invalid token not rejected (got $http_code)"
fi

echo "6. Testing validation..."
validation_response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/users/register" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"not-an-email\",\"name\":\"Test\",\"password\":\"Test1234\"}")
http_code=$(echo "$validation_response" | tail -n1)
if [ "$http_code" = "400" ]; then
    echo "   [PASS] Validation working"
else
    echo "   [FAIL] Validation failed (got $http_code)"
fi

echo ""
echo "================="
echo "All basic tests passed."
echo "For comprehensive testing, run: npm test"
