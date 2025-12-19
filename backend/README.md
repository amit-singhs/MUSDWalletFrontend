# BlueDollar MUSD Wallet Backend API

Backend API server for the BlueDollar MUSD Wallet application - a dual-mode (Customer Wallet + Merchant POS) mobile payment system built on Bitcoin Cash (BCH) blockchain.

## 🚀 Features Implemented (Quick Wins)

### ✅ Phase 1 - Core Backend Functionality

- **User Authentication**
  - User registration with email/password
  - Secure login with JWT tokens
  - Token refresh mechanism
  - Password hashing with bcrypt
  - Protected routes with authentication middleware

- **User Profile Management**
  - Update user profile information
  - Complete onboarding flows
  - Switch between app modes (wallet/pos)
  - Switch between display modes (beginner/advanced)
  - Profile data persistence

- **Family Contacts Management**
  - Create, read, update, delete contacts
  - Favorite contacts
  - Search and filter contacts
  - Pagination support
  - Relationship tracking

- **User Settings**
  - Customizable app settings
  - Theme preferences
  - Notification preferences
  - Language and currency display
  - Security settings (2FA, biometric, PIN)
  - Reset to defaults

- **Transaction History**
  - Store transaction records
  - Query transactions with filters
  - Transaction statistics
  - Support for multiple transaction types
  - Pagination and sorting

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **Cache**: Redis
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **Logging**: Winston
- **Security**: Helmet, CORS
- **Rate Limiting**: express-rate-limit
- **Blockchain**: mainnet-js (Bitcoin Cash)

## 📦 Installation

### Prerequisites

- Node.js >= 18.0.0
- PostgreSQL >= 14
- Redis >= 6.0
- npm >= 9.0.0

### Setup Steps

1. **Clone the repository**
   ```bash
   cd MUSDWalletBackend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb musd_wallet

   # Or using psql
   psql -U postgres
   CREATE DATABASE musd_wallet;
   \q
   ```

5. **Start Redis**
   ```bash
   redis-server
   ```

6. **Run database migrations**
   ```bash
   npm run migrate
   ```

7. **Start development server**
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3000`

## 📝 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/musd_wallet
DB_HOST=localhost
DB_PORT=5432
DB_NAME=musd_wallet
DB_USER=postgres
DB_PASSWORD=your_password

# Redis
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=30d

# BCrypt
BCRYPT_ROUNDS=10

# Bitcoin Cash
BCH_NETWORK=mainnet
ELECTRUM_SERVER=electrum.imaginary.cash:50002

# CORS
ALLOWED_ORIGINS=http://localhost:8081,http://localhost:19006
```

## 🔌 API Endpoints

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| POST | `/auth/refresh` | Refresh access token | No |
| POST | `/auth/logout` | Logout user | Yes |
| GET | `/auth/me` | Get current user | Yes |

### User Profile

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| PUT | `/user/profile` | Update profile | Yes |
| POST | `/user/onboarding/stage1` | Complete onboarding | Yes |
| PUT | `/user/app-mode` | Update app mode | Yes |
| PUT | `/user/display-mode` | Update display mode | Yes |

### Family Contacts

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/family` | Get all contacts | Yes |
| GET | `/family/:id` | Get contact by ID | Yes |
| POST | `/family` | Create contact | Yes |
| PUT | `/family/:id` | Update contact | Yes |
| DELETE | `/family/:id` | Delete contact | Yes |
| PATCH | `/family/:id/favorite` | Toggle favorite | Yes |

### Settings

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/settings` | Get settings | Yes |
| PUT | `/settings` | Update settings | Yes |
| POST | `/settings/reset` | Reset to defaults | Yes |

### Transactions

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/transactions` | Get all transactions | Yes |
| GET | `/transactions/stats` | Get statistics | Yes |
| GET | `/transactions/:id` | Get by ID | Yes |
| GET | `/transactions/hash/:hash` | Get by hash | Yes |
| POST | `/transactions` | Create transaction | Yes |

## 📋 API Examples

### Register User

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "display_name": "John Doe",
    "dollar_name": "johndollar"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'
```

### Create Family Contact

```bash
curl -X POST http://localhost:3000/api/v1/family \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "Mom",
    "relationship": "Mother",
    "email": "mom@example.com",
    "phone": "+1234567890",
    "country_code": "US",
    "is_favorite": true
  }'
```

### Get Transactions

```bash
curl -X GET "http://localhost:3000/api/v1/transactions?page=1&limit=20&type=send" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 🗄️ Database Schema

### Users Table
- id (UUID, Primary Key)
- email (VARCHAR, Unique)
- password_hash (VARCHAR)
- display_name (VARCHAR)
- dollar_name (VARCHAR)
- app_mode (ENUM: wallet, pos)
- display_mode (ENUM: beginner, advanced)
- is_verified (BOOLEAN)
- is_active (BOOLEAN)
- created_at, updated_at (TIMESTAMP)

### User Profiles Table
- user_id (UUID, Foreign Key)
- country_code (VARCHAR)
- onboarding_stage1_complete (BOOLEAN)
- onboarding_stage1_data (JSONB)
- avatar_url (TEXT)
- bio (TEXT)
- preferred_language (VARCHAR)
- timezone (VARCHAR)
- created_at, updated_at (TIMESTAMP)

### Family Contacts Table
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key)
- name (VARCHAR)
- relationship (VARCHAR)
- email, phone, country_code (VARCHAR)
- wallet_address (VARCHAR)
- is_favorite (BOOLEAN)
- created_at, updated_at (TIMESTAMP)

### User Settings Table
- user_id (UUID, Foreign Key)
- theme (ENUM)
- notification preferences (BOOLEAN)
- security settings (BOOLEAN)
- language, currency_display (VARCHAR)
- created_at, updated_at (TIMESTAMP)

### Transactions Table
- id (UUID, Primary Key)
- user_id, wallet_id (UUID, Foreign Keys)
- transaction_hash (VARCHAR, Unique)
- type (ENUM: send, receive, payment, etc.)
- status (ENUM: pending, confirmed, failed)
- amount, fee (DECIMAL)
- from_address, to_address (VARCHAR)
- block_height, confirmations (INTEGER)
- metadata (JSONB)
- created_at, confirmed_at (TIMESTAMP)

## 🔐 Security Features

- **Password Security**: Bcrypt hashing with configurable rounds
- **JWT Authentication**: Secure token-based authentication
- **Rate Limiting**: Prevents brute force attacks
- **CORS Protection**: Configurable allowed origins
- **Helmet**: Security headers
- **Input Validation**: express-validator for all inputs
- **SQL Injection Prevention**: Parameterized queries

## 🧪 Development

### Available Scripts

```bash
# Development with auto-reload
npm run dev

# Build TypeScript
npm run build

# Production start
npm start

# Run migrations
npm run migrate

# Lint code
npm run lint

# Format code
npm run format
```

### Project Structure

```
MUSDWalletBackend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── index.ts     # Main config
│   │   ├── database.ts  # PostgreSQL setup
│   │   └── redis.ts     # Redis setup
│   ├── controllers/     # Request handlers
│   │   ├── authController.ts
│   │   ├── profileController.ts
│   │   ├── familyController.ts
│   │   ├── settingsController.ts
│   │   └── transactionController.ts
│   ├── middleware/      # Express middleware
│   │   ├── auth.ts
│   │   ├── validation.ts
│   │   └── errorHandler.ts
│   ├── routes/          # API routes
│   │   ├── index.ts
│   │   ├── authRoutes.ts
│   │   └── ...
│   ├── types/           # TypeScript types
│   │   └── index.ts
│   ├── utils/           # Utility functions
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   └── jwt.ts
│   └── server.ts        # Entry point
├── .env.example         # Environment template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🔄 Next Steps - Blockchain Integration

To integrate with Bitcoin Cash blockchain using **mainnet-js**:

### 1. Install mainnet-js
```bash
npm install mainnet-js
```

### 2. Create Wallet Service
```typescript
import { Wallet } from 'mainnet-js';

// Create wallet from seed
const wallet = await Wallet.fromSeed('your-mnemonic-seed');

// Get balance
const balance = await wallet.getBalance();

// Send transaction
const txId = await wallet.send([{
  cashaddr: 'bitcoincash:qp....',
  value: 1000,
  unit: 'sat'
}]);
```

### 3. Implement Features
- Wallet creation with HD derivation
- Transaction broadcasting
- Balance monitoring
- Block confirmation tracking
- CashTokens NFT integration (for receipts)

## 📚 Additional Resources

- [Bitcoin Cash Documentation](https://bitcoincash.org)
- [mainnet-js Documentation](https://mainnet.cash)
- [Express.js Guide](https://expressjs.com)
- [PostgreSQL Documentation](https://postgresql.org/docs)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

## 📄 License

MIT License

## 👥 Support

For issues and questions:
- GitHub Issues: [Create an issue]
- Email: support@bluedollar.com

---

**Built with ❤️ for the BlueDollar MUSD Wallet project**
