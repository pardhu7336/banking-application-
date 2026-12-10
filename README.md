# Banking Ledger API

A REST API for user authentication, bank account management, and balance calculations backed by an immutable double-entry ledger.

## Live Demo

**Deployed API:** https://banking-application-s4yb.onrender.com/

The root endpoint responds with:

```text
Ledger Service is up and running
```

## Features

- User registration, login, and logout
- Password hashing with bcrypt
- JWT authentication through cookies or the `Authorization` header
- Logout token blacklisting
- Account creation and account balance lookup
- Double-entry DEBIT and CREDIT ledger records
- MongoDB transactions for atomic fund transfers
- Idempotency keys to prevent duplicate processing
- Registration and transaction email notifications through Gmail OAuth2

## Tech Stack

- Node.js
- Express
- MongoDB with Mongoose
- JSON Web Tokens
- bcryptjs
- Nodemailer
- Gmail OAuth2

## Project Structure

```text
banking project/
├── server.js                 # Application entry point and database connection
├── src/
│   ├── app.js                # Express app and route registration
│   ├── config/
│   │   └── db.js             # MongoDB connection
│   ├── controllers/          # HTTP request handlers
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── models/
│   │   ├── user.model.js
│   │   ├── account.model.js
│   │   ├── transaction.model.js
│   │   ├── ledger.model.js
│   │   └── blacklist.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── account.routes.js
│   │   └── transaction.routes.js
│   └── services/
│       └── email.service.js
├── package.json
└── .env
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- MongoDB Atlas or a local MongoDB instance
- A Gmail account configured for Nodemailer OAuth2

### Installation

```bash
npm install
```

Create an `.env` file in the project root:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
NODE_ENV=development

EMAIL_USER=your_email@gmail.com
CLIENT_ID=your_google_oauth_client_id
CLIENT_SECRET=your_google_oauth_client_secret
REFRESH_TOKEN=your_google_oauth_refresh_token
```

> Never commit real MongoDB, JWT, or OAuth credentials to Git. Rotate credentials if they have ever been shared or committed publicly.

### Run Locally

```bash
npm run dev
```

The API is available at:

```text
http://localhost:3000
```

For a normal production-style start:

```bash
npm start
```

## Authentication

Authentication uses a JWT containing the authenticated user ID. The token expires after three days.

You can authenticate by:

1. Sending the JWT in the `token` cookie returned by login or registration, or
2. Sending it in the header:

```http
Authorization: Bearer <jwt>
```

Logout adds the token to a blacklist for the remaining three-day period.

## API Endpoints

Base URL:

```text
http://localhost:3000
```

Use the deployed URL for hosted requests.

### Health Check

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `GET` | `/` | Confirm that the service is running | No |

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a user | No |
| `POST` | `/api/auth/login` | Log in and receive a JWT | No |
| `POST` | `/api/auth/logout` | Blacklist the active token | No |

#### Register

```bash
curl -X POST https://banking-application-s4yb.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Pardhu",
    "email": "pardhu@example.com",
    "password": "StrongPassword123"
  }'
```

#### Login

```bash
curl -X POST https://banking-application-s4yb.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "pardhu@example.com",
    "password": "StrongPassword123"
  }'
```

### Accounts

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `POST` | `/api/accounts` | Create an account for the logged-in user | Yes |
| `GET` | `/api/accounts` | Retrieve accounts | Yes |
| `GET` | `/api/accounts/balance/:accountId` | Get a balance owned by the logged-in user | Yes |

#### Create Account

```bash
curl -X POST https://banking-application-s4yb.onrender.com/api/accounts \
  -H "Authorization: Bearer <jwt>"
```

#### Get Balance

```bash
curl https://banking-application-s4yb.onrender.com/api/accounts/balance/<accountId> \
  -H "Authorization: Bearer <jwt>"
```

### Transactions

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| `POST` | `/api/transactions` | Transfer funds between active accounts | Yes |
| `POST` | `/api/transactions/system/initial-funds` | Credit an account from a system account | System user |

#### Transfer Funds

```bash
curl -X POST https://banking-application-s4yb.onrender.com/api/transactions \
  -H "Authorization: Bearer <jwt>" \
  -H "Content-Type: application/json" \
  -d '{
    "fromAccount": "<senderAccountId>",
    "toAccount": "<recipientAccountId>",
    "amount": 500,
    "idempotencyKey": "unique-transfer-key-001"
  }'
```

`idempotencyKey` must be unique for each transaction request. Reusing a completed key returns the existing transaction instead of processing it again.

#### Add Initial Funds

```bash
curl -X POST https://banking-application-s4yb.onrender.com/api/transactions/system/initial-funds \
  -H "Authorization: Bearer <systemUserJwt>" \
  -H "Content-Type: application/json" \
  -d '{
    "toAccount": "<accountId>",
    "amount": 1000,
    "idempotencyKey": "initial-funds-key-001"
  }'
```

This endpoint is restricted to users marked as `systemUser` in the database.

## How the Ledger Works

Account balances are not stored directly. They are calculated from ledger entries:

```text
Balance = Total Credits - Total Debits
```

For a normal transfer:

1. The source account receives a `DEBIT` entry.
2. The destination account receives a `CREDIT` entry.
3. The transaction is marked `COMPLETED`.
4. MongoDB commits the related records atomically.

Ledger entries are immutable and cannot be updated or deleted through model update and delete operations.

## Statuses

### Account Status

- `ACTIVE`
- `FROZEN`
- `CLOSED`

Both accounts in a transfer must be `ACTIVE`.

### Transaction Status

- `PENDING`
- `COMPLETED`
- `FAILED`
- `REVERSED`

## Deployment

The project is deployed on Render.

For deployment, configure the environment variables listed above in the Render dashboard and set the service start command to:

```bash
npm start
```

## Known Limitations

- The project has no frontend; it is an API-only service.
- There is currently no automated test suite.
- Email delivery depends on valid Gmail OAuth2 credentials.
- The local server currently listens on port `3000` even though `PORT` is not read in `server.js`.

## License

ISC