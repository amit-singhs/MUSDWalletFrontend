# BlueDollar MUSD Wallet - API Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

---

## 🔐 Authentication Endpoints

### 1. Register User
Create a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "phone": "+1234567890",
  "display_name": "John Doe",
  "dollar_name": "johndollar"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "displayName": "John Doe",
      "dollarName": "johndollar",
      "appMode": "wallet",
      "displayMode": "beginner",
      "isVerified": false,
      "createdAt": "2024-01-15T10:30:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### 2. Login
Authenticate user and get tokens.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { /* user object */ },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### 3. Refresh Token
Get a new access token using refresh token.

**Endpoint:** `POST /auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

### 4. Get Current User
Get authenticated user's profile.

**Endpoint:** `GET /auth/me`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "phone": "+1234567890",
    "displayName": "John Doe",
    "dollarName": "johndollar",
    "appMode": "wallet",
    "displayMode": "beginner",
    "isVerified": false,
    "profile": {
      "countryCode": "US",
      "onboardingStage1Complete": true,
      "avatarUrl": "https://...",
      "bio": "...",
      "preferredLanguage": "en",
      "timezone": "America/New_York"
    },
    "settings": {
      "theme": "system",
      "notificationsEnabled": true,
      "pushNotifications": true,
      "emailNotifications": true,
      "language": "en",
      "currencyDisplay": "USD"
    }
  }
}
```

---

### 5. Logout
Logout user (invalidate tokens if implemented).

**Endpoint:** `POST /auth/logout`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 👤 User Profile Endpoints

### 1. Update Profile
Update user profile information.

**Endpoint:** `PUT /user/profile`

**Headers:** `Authorization: Bearer TOKEN`

**Request Body:**
```json
{
  "display_name": "John Updated",
  "dollar_name": "johnupdated",
  "phone": "+1234567890",
  "country_code": "US",
  "avatar_url": "https://...",
  "bio": "My bio",
  "preferred_language": "en",
  "timezone": "America/New_York"
}
```

**Response:** `200 OK`

---

### 2. Complete Onboarding Stage 1
Mark onboarding as complete with data.

**Endpoint:** `POST /user/onboarding/stage1`

**Headers:** `Authorization: Bearer TOKEN`

**Request Body:**
```json
{
  "onboarding_data": {
    "receive_frequency": "monthly",
    "current_method": "western_union",
    "fee_awareness": true,
    "phone_number": "+1234567890",
    "country_code": "US",
    "dollar_name": "johndollar"
  }
}
```

**Response:** `200 OK`

---

### 3. Update App Mode
Switch between wallet and POS mode.

**Endpoint:** `PUT /user/app-mode`

**Headers:** `Authorization: Bearer TOKEN`

**Request Body:**
```json
{
  "app_mode": "wallet"
}
```
*Values: `wallet` | `pos`*

**Response:** `200 OK`

---

### 4. Update Display Mode
Switch between beginner and advanced mode.

**Endpoint:** `PUT /user/display-mode`

**Headers:** `Authorization: Bearer TOKEN`

**Request Body:**
```json
{
  "display_mode": "advanced"
}
```
*Values: `beginner` | `advanced`*

**Response:** `200 OK`

---

## 👨‍👩‍👧‍👦 Family Contacts Endpoints

### 1. Get All Contacts
Retrieve all family contacts with pagination.

**Endpoint:** `GET /family`

**Headers:** `Authorization: Bearer TOKEN`

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 50)
- `search` (string, optional)

**Example:** `GET /family?page=1&limit=20&search=mom`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "name": "Mom",
      "relationship": "Mother",
      "email": "mom@example.com",
      "phone": "+1234567890",
      "country_code": "US",
      "wallet_address": "bitcoincash:qp...",
      "is_favorite": true,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

---

### 2. Get Contact by ID
Get a single family contact.

**Endpoint:** `GET /family/:id`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`

---

### 3. Create Contact
Add a new family contact.

**Endpoint:** `POST /family`

**Headers:** `Authorization: Bearer TOKEN`

**Request Body:**
```json
{
  "name": "Mom",
  "relationship": "Mother",
  "email": "mom@example.com",
  "phone": "+1234567890",
  "country_code": "US",
  "send_method": "Western Union",
  "wallet_address": "bitcoincash:qp...",
  "notes": "Sends money monthly",
  "is_favorite": true
}
```

**Response:** `201 Created`

---

### 4. Update Contact
Update an existing contact.

**Endpoint:** `PUT /family/:id`

**Headers:** `Authorization: Bearer TOKEN`

**Request Body:** (same as create, all fields optional)

**Response:** `200 OK`

---

### 5. Delete Contact
Remove a family contact.

**Endpoint:** `DELETE /family/:id`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Family contact deleted successfully",
  "data": {
    "id": "uuid"
  }
}
```

---

### 6. Toggle Favorite
Toggle favorite status of a contact.

**Endpoint:** `PATCH /family/:id/favorite`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`

---

## ⚙️ Settings Endpoints

### 1. Get Settings
Retrieve user settings.

**Endpoint:** `GET /settings`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "user_id": "uuid",
    "theme": "system",
    "notifications_enabled": true,
    "push_notifications": true,
    "email_notifications": true,
    "sms_notifications": false,
    "biometric_enabled": false,
    "pin_enabled": false,
    "two_factor_enabled": false,
    "language": "en",
    "currency_display": "USD"
  }
}
```

---

### 2. Update Settings
Update user settings.

**Endpoint:** `PUT /settings`

**Headers:** `Authorization: Bearer TOKEN`

**Request Body:** (all fields optional)
```json
{
  "theme": "dark",
  "notifications_enabled": true,
  "push_notifications": true,
  "email_notifications": false,
  "sms_notifications": false,
  "biometric_enabled": true,
  "pin_enabled": false,
  "two_factor_enabled": false,
  "language": "en",
  "currency_display": "BCH"
}
```

**Field Values:**
- `theme`: `light` | `dark` | `system` | `bluedolla`
- `currency_display`: `USD` | `BCH`

**Response:** `200 OK`

---

### 3. Reset Settings
Reset all settings to defaults.

**Endpoint:** `POST /settings/reset`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`

---

## 💰 Transaction Endpoints

### 1. Get All Transactions
Retrieve transaction history with filters.

**Endpoint:** `GET /transactions`

**Headers:** `Authorization: Bearer TOKEN`

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 20)
- `type` (string, optional): `send` | `receive` | `payment` | `refund` | `stake` | `unstake` | `yield_claim`
- `status` (string, optional): `pending` | `confirmed` | `failed`
- `from_date` (ISO date, optional)
- `to_date` (ISO date, optional)
- `sort` (string, default: `created_at`): `created_at` | `amount` | `confirmations`
- `order` (string, default: `desc`): `asc` | `desc`

**Example:** `GET /transactions?page=1&limit=20&type=send&status=confirmed`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "transaction_hash": "abc123...",
      "type": "send",
      "status": "confirmed",
      "amount": "10.50",
      "fee": "0.001",
      "from_address": "bitcoincash:qp...",
      "to_address": "bitcoincash:qr...",
      "block_height": 825000,
      "confirmations": 6,
      "metadata": {
        "merchant_name": "Coffee Shop",
        "description": "Morning coffee"
      },
      "created_at": "2024-01-15T10:30:00Z",
      "confirmed_at": "2024-01-15T10:40:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

### 2. Get Transaction by ID
Get a single transaction.

**Endpoint:** `GET /transactions/:id`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`

---

### 3. Get Transaction by Hash
Find transaction by blockchain hash.

**Endpoint:** `GET /transactions/hash/:hash`

**Headers:** `Authorization: Bearer TOKEN`

**Response:** `200 OK`

---

### 4. Get Transaction Statistics
Get aggregated transaction statistics.

**Endpoint:** `GET /transactions/stats`

**Headers:** `Authorization: Bearer TOKEN`

**Query Parameters:**
- `period` (string, default: `30d`): `7d` | `30d` | `90d` | `1y`

**Example:** `GET /transactions/stats?period=30d`

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "total_transactions": "45",
    "total_sent_count": "30",
    "total_received_count": "15",
    "total_sent_amount": "500.50",
    "total_received_amount": "750.25",
    "total_fees": "0.15"
  }
}
```

---

### 5. Create Transaction
Record a new transaction (after blockchain tx).

**Endpoint:** `POST /transactions`

**Headers:** `Authorization: Bearer TOKEN`

**Request Body:**
```json
{
  "wallet_id": "uuid",
  "transaction_hash": "abc123...",
  "type": "send",
  "amount": "10.50",
  "fee": "0.001",
  "from_address": "bitcoincash:qp...",
  "to_address": "bitcoincash:qr...",
  "metadata": {
    "merchant_name": "Coffee Shop",
    "description": "Morning coffee"
  }
}
```

**Response:** `201 Created`

---

## 🏥 Health Check

### Check API Status
Verify API is running.

**Endpoint:** `GET /api/v1/health`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "BlueDollar API is running",
  "timestamp": "2024-01-15T10:30:00Z",
  "environment": "development"
}
```

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

### Validation Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

---

## 🚨 Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 429 | Too Many Requests (rate limit) |
| 500 | Internal Server Error |

---

## 🔒 Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 per window
- **Response when exceeded**: `429 Too Many Requests`

---

## 📝 Notes

- All timestamps are in ISO 8601 format (UTC)
- All amounts are stored as strings to preserve precision
- UUIDs are used for all IDs
- Pagination starts at page 1
- Default page limit varies by endpoint
