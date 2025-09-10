## Subscription Billing Simulator

A minimal Node.js/Express app that simulates subscription billing with JWT authentication, LLM-powered tagging/summary generation, periodic billing ticks, and structured request logging.

### Features
- **JWT auth**: Signup/login endpoints, protected routes via Bearer token.
- **LLM tagging (Grok)**: Generates tags and a one-sentence summary from `campaignDescription` via an external LLM API.
- **Billing simulation**: Periodically charges active subscriptions and records transactions in memory.
- **Request logging**: Winston logger with timestamped JSON logs and in-memory `logs[]` endpoint.

### Project Structure
```
src/
  index.js
  config/env.js
  middleware/{auth.js, logger.js}
  models/{subscription.js, transaction.js}
  routes/{auth.js, subscriptions.js, transactions.js, logs.js}
  services/{llm.js, billing.js}
  utils/validators.js
tests/
  subscriptions.test.js
```

### Requirements
- Node.js 18+ (tested on Node 22)
- npm

### Setup
1. Install dependencies:
```
npm install
```
2. Create a `.env` file in the project root (see Environment Variables below).
3. Start the server:
```
npm start
```
Server runs on `http://localhost:3000` by default.

### Environment Variables
- `PORT` (default `3000`): HTTP port.
- `GROK_API_URL`: LLM endpoint URL used by `src/services/llm.js`.
- `GROK_TOKEN`: your_grok_token_here.
- `JWT_SECRET` (default `dev_secret_change_me`): Secret for signing JWTs.
- `BILLING_TICK_MS` (default `60000`): Interval in ms for billing ticks.

Example `.env`:
```
PORT=3000
JWT_SECRET=please_change_me
GROK_API_URL=https://api.your-llm.example/v1/chat/completions
GROK_TOKEN=your_personal_api_key
BILLING_TICK_MS=60000
LOG_LEVEL=info
```

### Example API Requests

All examples assume `http://localhost:3000`.

1) Signup
```
POST /auth/signup
Content-Type: application/json

{ "email": "user@example.com", "password": "password" }
```

2) Login (get JWT)
```
POST /auth/login
Content-Type: application/json

{ "email": "user@example.com", "password": "password" }
```
Response:
```
{ "token": "<JWT>" }
```

3) Create subscription (protected)
```
POST /subscriptions
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "donorId": "donor123",
  "amount": 25,
  "currency": "USD",
  "interval": "daily",        // daily | monthly | every1min | every5min | weekly
  "campaignDescription": "Emergency food and clean water for earthquake victims in Nepal"
}
```
Response includes generated `tags` and `summary` from the LLM.

4) List active subscriptions (protected)
```
GET /subscriptions
Authorization: Bearer <JWT>
```

5) Deactivate a subscription (protected)
```
DELETE /subscriptions/:donorId
Authorization: Bearer <JWT>
```

6) List transactions (protected)
```
GET /transactions
Authorization: Bearer <JWT>
```

7) Create a mock transaction (protected)
```
POST /transactions/mock
Authorization: Bearer <JWT>
Content-Type: application/json

{ "donorId": "donor123" }
```

8) Request logs (protected)
```
GET /logs
Authorization: Bearer <JWT>
```

### How LLM Is Used
When creating a subscription, `campaignDescription` is sent to the configured LLM (`GROK_API_URL`) with an instruction to return JSON containing:
```
{ "tags": ["..."], "summary": "..." }
```
The service parses the response; if parsing fails, it falls back to `{ tags: [], summary: campaignDescription.slice(0, 120) }`.

### Billing Simulation
- A periodic job runs every `BILLING_TICK_MS` and checks each active subscription.
- If `lastChargedAt` is null or enough time has passed, it creates a transaction and updates `lastChargedAt`.
- Supported intervals (by default implementation): `daily`, `monthly`, `weekly`, `every5min`, `every1min`.

### Notes
- Data is kept in **in-memory** stores (`Map`/arrays). Restarting the server clears data; you will need to recreate users, subscriptions, and transactions after restart.
- The LLM integration requires a valid `GROK_API_URL` and a working API token in `GROK_TOKEN`. You must provide your own personal API key to run Grok calls.
- This repository is a simulator for demonstration/testing purposes only.

### Run Tests
```
npm test
```