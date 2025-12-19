# 🚀 Getting Started with BlueDollar Backend

Quick start guide to get the BlueDollar MUSD Wallet backend running on your machine.

## ⚡ Quick Start (5 minutes)

### Step 1: Install Dependencies

```bash
cd MUSDWalletBackend
npm install
```

### Step 2: Set Up Environment

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your configuration (use your preferred editor)
nano .env
```

**Minimum required changes in .env:**
```env
# Change these JWT secrets to something secure!
JWT_SECRET=your-actual-secret-key-here-change-this-now
JWT_REFRESH_SECRET=your-refresh-secret-here-change-this-now

# Update database credentials if different
DB_PASSWORD=your_postgres_password
```

### Step 3: Set Up PostgreSQL

**Option A: Using Docker (Easiest)**
```bash
docker run --name musd-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=musd_wallet \
  -p 5432:5432 \
  -d postgres:14
```

**Option B: Using local PostgreSQL**
```bash
# Create database
psql -U postgres -c "CREATE DATABASE musd_wallet;"
```

### Step 4: Set Up Redis

**Option A: Using Docker**
```bash
docker run --name musd-redis \
  -p 6379:6379 \
  -d redis:latest
```

**Option B: Using local Redis**
```bash
redis-server
```

### Step 5: Start the Server

```bash
# Development mode with auto-reload
npm run dev
```

The server will start on **http://localhost:3000** ✨

---

## 🧪 Test the API

### 1. Check Health

```bash
curl http://localhost:3000/api/v1/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "BlueDollar API is running",
  "timestamp": "2024-01-15T10:30:00Z",
  "environment": "development"
}
```

### 2. Register a User

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!",
    "display_name": "Test User",
    "dollar_name": "testdollar"
  }'
```

You'll receive an `accessToken` in the response. Copy it!

### 3. Get Your Profile

```bash
# Replace YOUR_TOKEN with the accessToken from step 2
curl http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Create a Family Contact

```bash
curl -X POST http://localhost:3000/api/v1/family \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Mom",
    "relationship": "Mother",
    "email": "mom@example.com",
    "is_favorite": true
  }'
```

---

## 🐳 Using Docker Compose (All-in-One)

Create a `docker-compose.yml` file:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: musd_wallet
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:latest
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

Then run:

```bash
# Start databases
docker-compose up -d

# Install dependencies
npm install

# Start backend
npm run dev
```

---

## 📱 Connect to Frontend

### Update Frontend API Configuration

In your React Native app (`MUSDWalletFrontend`), create/update the API configuration:

**File:** `MUSDWalletFrontend/src/config/api.ts`

```typescript
const API_BASE_URL = __DEV__
  ? 'http://localhost:3000/api/v1'  // Development
  : 'https://api.bluedollar.com/api/v1'; // Production

export const API_ENDPOINTS = {
  // Auth
  REGISTER: `${API_BASE_URL}/auth/register`,
  LOGIN: `${API_BASE_URL}/auth/login`,
  REFRESH_TOKEN: `${API_BASE_URL}/auth/refresh`,
  GET_ME: `${API_BASE_URL}/auth/me`,

  // Profile
  UPDATE_PROFILE: `${API_BASE_URL}/user/profile`,
  COMPLETE_ONBOARDING: `${API_BASE_URL}/user/onboarding/stage1`,

  // Family
  FAMILY_CONTACTS: `${API_BASE_URL}/family`,

  // Settings
  SETTINGS: `${API_BASE_URL}/settings`,

  // Transactions
  TRANSACTIONS: `${API_BASE_URL}/transactions`,
};
```

### Example API Call from React Native

```typescript
import axios from 'axios';
import { API_ENDPOINTS } from './config/api';

// Login function
const login = async (email: string, password: string) => {
  try {
    const response = await axios.post(API_ENDPOINTS.LOGIN, {
      email,
      password,
    });

    const { accessToken, refreshToken, user } = response.data.data;

    // Store tokens in AsyncStorage
    await AsyncStorage.setItem('@access_token', accessToken);
    await AsyncStorage.setItem('@refresh_token', refreshToken);

    return user;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};
```

---

## 🔧 Common Issues & Solutions

### Issue: Database connection failed

**Solution:**
```bash
# Check if PostgreSQL is running
pg_isready

# Check connection
psql -U postgres -d musd_wallet

# If using Docker
docker ps  # Check if postgres container is running
docker logs musd-postgres  # Check logs
```

### Issue: Redis connection failed

**Solution:**
```bash
# Check if Redis is running
redis-cli ping
# Should respond with: PONG

# If using Docker
docker ps  # Check if redis container is running
```

### Issue: Port 3000 already in use

**Solution:**
```bash
# Change PORT in .env file
PORT=3001

# Or kill the process using port 3000
lsof -ti:3000 | xargs kill
```

### Issue: JWT token invalid

**Solution:**
- Make sure you've set unique `JWT_SECRET` and `JWT_REFRESH_SECRET` in `.env`
- Tokens expire after 7 days by default (configurable in `.env`)
- Use the `/auth/refresh` endpoint to get a new access token

---

## 📊 Database Management

### View Database

```bash
# Connect to database
psql -U postgres -d musd_wallet

# List tables
\dt

# View users
SELECT * FROM users;

# View family contacts
SELECT * FROM family_contacts;

# Exit
\q
```

### Reset Database

```bash
# Drop and recreate database
psql -U postgres -c "DROP DATABASE musd_wallet;"
psql -U postgres -c "CREATE DATABASE musd_wallet;"

# Restart server (migrations run automatically)
npm run dev
```

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change all secrets in `.env` file
- [ ] Use strong JWT secrets (min 32 characters)
- [ ] Enable HTTPS in production
- [ ] Set `NODE_ENV=production`
- [ ] Use environment-specific `.env` files
- [ ] Enable rate limiting (already configured)
- [ ] Set up proper CORS origins
- [ ] Use strong database passwords
- [ ] Enable database SSL in production
- [ ] Set up monitoring and logging
- [ ] Enable Redis password protection

---

## 📖 Next Steps

1. **Implement Blockchain Integration**
   - Add Bitcoin Cash wallet creation
   - Implement transaction broadcasting
   - Set up blockchain monitoring

2. **Add More Features**
   - P2P marketplace APIs
   - Staking/yield management
   - Refund system
   - NFT receipts

3. **Enhance Security**
   - Implement 2FA
   - Add email verification
   - Set up rate limiting per user
   - Add request signing

4. **Testing**
   - Write unit tests
   - Add integration tests
   - Set up CI/CD pipeline

5. **Documentation**
   - Add Swagger/OpenAPI docs
   - Create Postman collection
   - Write integration guides

---

## 💬 Need Help?

- **Documentation**: See `README.md` for full details
- **API Reference**: See `API_DOCUMENTATION.md`
- **Issues**: Check existing issues or create new one
- **Email**: support@bluedollar.com

---

**🎉 You're all set! Happy coding!**
