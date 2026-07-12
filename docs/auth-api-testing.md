# TransitOps — Auth API Testing Guide (Postman)

Base URL: `http://localhost:5000/api/v1`

---

## 1. Register User

**Method:** POST
**URL:** `{{baseUrl}}/auth/register`
**Headers:** `Content-Type: application/json`

**Body (raw JSON):**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "DRIVER"
}
```

**Valid Roles:**
- ADMIN
- FLEET_MANAGER
- DRIVER
- SAFETY_OFFICER
- FINANCIAL_ANALYST

**Expected Response (201):**
```json
{
  "statusCode": 201,
  "message": "Registration successful",
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "DRIVER",
      "createdAt": "2026-07-12T10:00:00.000Z",
      "updatedAt": "2026-07-12T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

## 2. Login User

**Method:** POST
**URL:** `{{baseUrl}}/auth/login`
**Headers:** `Content-Type: application/json`

**Body (raw JSON):**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Expected Response (200):**
```json
{
  "statusCode": 200,
  "message": "Login successful",
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "fullName": "John Doe",
      "email": "john@example.com",
      "role": "DRIVER",
      "createdAt": "2026-07-12T10:00:00.000Z",
      "updatedAt": "2026-07-12T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Postman Setup:**
- After login, go to Tests tab
- Add script to save token:
```javascript
var jsonData = pm.response.json();
pm.environment.set("token", jsonData.data.token);
```

---

## 3. Get Current User

**Method:** GET
**URL:** `{{baseUrl}}/auth/me`
**Headers:**
- `Authorization: Bearer {{token}}`

**Expected Response (200):**
```json
{
  "statusCode": 200,
  "message": "User fetched successfully",
  "success": true,
  "data": {
    "id": 1,
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "DRIVER",
    "createdAt": "2026-07-12T10:00:00.000Z",
    "updatedAt": "2026-07-12T10:00:00.000Z"
  }
}
```

---

## 4. Logout User

**Method:** POST
**URL:** `{{baseUrl}}/auth/logout`
**Headers:**
- `Authorization: Bearer {{token}}`

**Expected Response (200):**
```json
{
  "statusCode": 200,
  "message": "Logout successful",
  "success": true,
  "data": null
}
```

---

## 5. Unauthorized Access (No Token)

**Method:** GET
**URL:** `{{baseUrl}}/auth/me`
**Headers:** None (no Authorization header)

**Expected Response (401):**
```json
{
  "statusCode": 401,
  "message": "Authentication required",
  "success": false,
  "errors": []
}
```

---

## 6. Invalid JWT

**Method:** GET
**URL:** `{{baseUrl}}/auth/me`
**Headers:**
- `Authorization: Bearer invalid.token.here`

**Expected Response (401):**
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "success": false,
  "errors": []
}
```

---

## 7. Expired JWT

**Method:** GET
**URL:** `{{baseUrl}}/auth/me`
**Headers:**
- `Authorization: Bearer <expired-token>`

**Expected Response (401):**
```json
{
  "statusCode": 401,
  "message": "Token has expired",
  "success": false,
  "errors": []
}
```

---

## 8. Duplicate Email

**Method:** POST
**URL:** `{{baseUrl}}/auth/register`
**Headers:** `Content-Type: application/json`

**Body (raw JSON):**
```json
{
  "fullName": "Jane Doe",
  "email": "john@example.com",
  "password": "password456",
  "role": "ADMIN"
}
```

**Expected Response (409):**
```json
{
  "statusCode": 409,
  "message": "User with this email already exists",
  "success": false,
  "errors": []
}
```

---

## 9. Invalid Password

**Method:** POST
**URL:** `{{baseUrl}}/auth/login`
**Headers:** `Content-Type: application/json`

**Body (raw JSON):**
```json
{
  "email": "john@example.com",
  "password": "wrongpassword"
}
```

**Expected Response (401):**
```json
{
  "statusCode": 401,
  "message": "Invalid email or password",
  "success": false,
  "errors": []
}
```

---

## 10. Validation Errors

**Method:** POST
**URL:** `{{baseUrl}}/auth/register`
**Headers:** `Content-Type: application/json`

**Body (raw JSON):**
```json
{
  "fullName": "Jo",
  "email": "invalid-email",
  "password": "123",
  "role": "INVALID_ROLE"
}
```

**Expected Response (400):**
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "success": false,
  "errors": [
    { "field": "fullName", "message": "Full name must be at least 3 characters" },
    { "field": "email", "message": "Invalid email address" },
    { "field": "password", "message": "Password must be at least 8 characters" },
    { "field": "role", "message": "Invalid enum value" }
  ]
}
```

---

## Quick Reference

| Test Case | Method | Endpoint | Auth | Status |
|---|---|---|---|---|
| Register | POST | /auth/register | No | 201 |
| Login | POST | /auth/login | No | 200 |
| Get Me | GET | /auth/me | Yes | 200 |
| Logout | POST | /auth/logout | Yes | 200 |
| No Token | GET | /auth/me | No | 401 |
| Invalid JWT | GET | /auth/me | Yes | 401 |
| Expired JWT | GET | /auth/me | Yes | 401 |
| Duplicate Email | POST | /auth/register | No | 409 |
| Wrong Password | POST | /auth/login | No | 401 |
| Validation Error | POST | /auth/register | No | 400 |

---

## Postman Collection Setup

1. Create collection: `TransitOps Auth`
2. Add environment variables:
   - `baseUrl`: `http://localhost:5000/api/v1`
   - `token`: (auto-set after login via Tests script)
3. Run requests in order: Register → Login → Get Me → Logout
