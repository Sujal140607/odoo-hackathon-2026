# TransitOps API Documentation

**Base URL:** `http://localhost:5000/api/v1`

**Content-Type:** `application/json`

---

## Authentication

TransitOps uses JWT (JSON Web Tokens) for authentication. Tokens are returned in the response body and set as HTTP-only cookies.

**Token Format:**
```
Authorization: Bearer <token>
```

---

## Endpoints

---

### 1. Register User

Create a new user account.

**Method:** `POST`

**Endpoint:** `/auth/register`

**Headers:**
| Header | Value | Required |
|---|---|---|
| Content-Type | application/json | Yes |

**Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "DRIVER"
}
```

**Body Fields:**
| Field | Type | Required | Validation |
|---|---|---|---|
| fullName | string | Yes | Min 3 characters |
| email | string | Yes | Valid email format |
| password | string | Yes | Min 8 characters |
| role | string | Yes | Must be valid Role enum |

**Valid Roles:**
- `ADMIN`
- `FLEET_MANAGER`
- `DRIVER`
- `SAFETY_OFFICER`
- `FINANCIAL_ANALYST`

**Success Response (201):**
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
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**

| Status | Message | Condition |
|---|---|---|
| 400 | Validation failed | Invalid input fields |
| 409 | User with this email already exists | Email already registered |

**400 Validation Error:**
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "success": false,
  "errors": [
    { "field": "fullName", "message": "Full name must be at least 3 characters" },
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

**409 Conflict:**
```json
{
  "statusCode": 409,
  "message": "User with this email already exists",
  "success": false,
  "errors": []
}
```

---

### 2. Login User

Authenticate an existing user and receive a JWT.

**Method:** `POST`

**Endpoint:** `/auth/login`

**Headers:**
| Header | Value | Required |
|---|---|---|
| Content-Type | application/json | Yes |

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Body Fields:**
| Field | Type | Required | Validation |
|---|---|---|---|
| email | string | Yes | Valid email format |
| password | string | Yes | Non-empty |

**Success Response (200):**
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
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**

| Status | Message | Condition |
|---|---|---|
| 400 | Validation failed | Invalid input fields |
| 401 | Invalid email or password | Wrong email or password |

**401 Unauthorized:**
```json
{
  "statusCode": 401,
  "message": "Invalid email or password",
  "success": false,
  "errors": []
}
```

---

### 3. Get Current User

Fetch the authenticated user's profile.

**Method:** `GET`

**Endpoint:** `/auth/me`

**Headers:**
| Header | Value | Required |
|---|---|---|
| Authorization | Bearer <token> | Yes |

**Success Response (200):**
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

**Error Responses:**

| Status | Message | Condition |
|---|---|---|
| 401 | Authentication required | No token provided |
| 401 | Invalid or expired token | Invalid JWT |
| 401 | User not found | User deleted after token issued |

**401 Unauthorized (No Token):**
```json
{
  "statusCode": 401,
  "message": "Authentication required",
  "success": false,
  "errors": []
}
```

---

### 4. Logout User

Clear the authentication cookie.

**Method:** `POST`

**Endpoint:** `/auth/logout`

**Headers:**
| Header | Value | Required |
|---|---|---|
| Authorization | Bearer <token> | Yes |

**Success Response (200):**
```json
{
  "statusCode": 200,
  "message": "Logout successful",
  "success": true,
  "data": null
}
```

**Error Responses:**

| Status | Message | Condition |
|---|---|---|
| 401 | Authentication required | No token provided |

---

## Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (Validation Error) |
| 401 | Unauthorized (Authentication Failed) |
| 409 | Conflict (Duplicate Resource) |
| 500 | Internal Server Error |

---

## Error Response Format

All errors follow a consistent format:

```json
{
  "statusCode": 400,
  "message": "Error message",
  "success": false,
  "errors": [
    {
      "field": "fieldName",
      "message": "Specific error detail"
    }
  ]
}
```

---

## Role Enum Reference

| Value | Description |
|---|---|
| ADMIN | Full system access |
| FLEET_MANAGER | Manages vehicles and drivers |
| DRIVER | Assigned to trips |
| SAFETY_OFFICER | Monitors safety metrics |
| FINANCIAL_ANALYST | Views financial reports |

---

## JWT Token

- **Expiry:** 7 days (configurable via `JWT_EXPIRES_IN` env var)
- **Storage:** HTTP-only cookie + response body
- **Payload:** `{ id, role }`

---

## Postman Environment Variables

```
baseUrl = http://localhost:5000/api/v1
token = (auto-set after login)
```
