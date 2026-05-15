# JigsawCoin Wallet API

> A simple wallet API (Express + PostgreSQL) for user registration, authentication via API keys, and transactions.

## Base URL
`https://jigsaw-coin-api.vercel.app/`.<br/>
All routes are mounted under `/api/v1`.

## Authentication
All routes require a registered app API key to be provided in the HTTP header:

```
x-api-key: <RAW_API_KEY>
```

## Base response format
All responses follow the shape:

```json
{
  "success": true|false,
  "message": "Human readable message",
  "payload": null | object | array
}
```

## Endpoints

### User
These are endpoints which refer to getting, fetching, and returning global users. Your own application needs to accept and provide the information below to the API and let it do the work.

#### 1. Lookup
Returns a user's global ID and basic info by email.
- Method: `GET`
- URL: `/api/v1/user/lookup/:email`

**Example Request (Axios)**
```javascript
const axios = require('axios');

async function lookupUser(email) {
  try {
    const response = await axios.get(
      `https://jigsaw-coin-api.vercel.app/api/v1/user/lookup/${email}`,
      { headers: { 'x-api-key': 'YOUR_RAW_API_KEY' } }
    );
    console.log("User:", response.data.payload);
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
  }
}
```

**Expected Payload (Success - 200 OK)**
```json
{
  "success": true,
  "message": "User found",
  "payload": {
    "id": "e8d3...",
    "email": "jesaya@ftui.ac.id"
  }
}
```

#### 2. Register
Registers a user. This API will take the information of the email and password and register it for the global database. It then returns the `global_user_id`. If the user already exists, it returns Status `409 Conflict`.
- Method: `POST`
- URL: `/api/v1/user/register`

**Example Request (Axios)**
```javascript
const axios = require('axios');

async function registerUser(email, password) {
  try {
    const response = await axios.post(
      'https://jigsaw-coin-api.vercel.app/api/v1/user/register',
      { email, password },
      { headers: { 'x-api-key': 'YOUR_RAW_API_KEY' } }
    );
    console.log("Registered:", response.data);
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
  }
}
```

**Expected Payload (Success - 201 Created / 200 OK)**
```json
{
  "success": true,
  "message": "User successfully registered",
  "payload": {
    "global_user_id": "e8d3..."
  }
}
```

#### 3. Login
Login a user. This API will take the email and compares the password given with the global database. It then returns the `global_user_id`. If the email or password is wrong, it returns Status `401 Unauthorized` or `404 Not Found`.
- Method: `POST`
- URL: `/api/v1/user/login`

**Example Request (Axios)**
```javascript
const axios = require('axios');

async function loginUser(email, password) {
  try {
    const response = await axios.post(
      'https://jigsaw-coin-api.vercel.app/api/v1/user/login',
      { email, password },
      { headers: { 'x-api-key': 'YOUR_RAW_API_KEY' } }
    );
    console.log("Logged In:", response.data);
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
  }
}
```

**Expected Payload (Success - 200 OK)**
```json
{
  "success": true,
  "message": "Login successful",
  "payload": {
    "global_user_id": "e8d3..."
  }
}
```

<br/>
<hr/>

### Wallet / Transactions (mounted under `/api/v1/wallet`)
These are endpoints which refer to getting and making transactions with the API. Your own application needs to accept and provide the information below to the API and let it do the work.

#### 1. Make a transaction
Removes or adds a user's balance based on their global_user_id. It utilizes a `reference_id` + your API Key to enforce idempotency (preventing duplicate transactions if a network drop occurs).
- Method: `POST`
- URL: `/api/v1/wallet/transaction`

**Example Request (Axios)**
```javascript
const axios = require('axios');

async function processPayment(userId, amount, orderId) {
  try {
    const response = await axios.post(
      'https://jigsaw-coin-api.vercel.app/api/v1/wallet/transaction',
      {
        global_user_id: userId,
        amount: -100.5,                  // Negative to deduct, positive to add
        reference_id: `ORDER_${orderId}` // Must be unique per transaction!
      },
      {
        headers: { 'x-api-key': 'YOUR_RAW_API_KEY' }
      }
    );
    console.log("Success:", response.data);
  } catch (error) {
    console.error("Error:", error.response?.data || error.message);
  }
}
```

**Expected Payload (Success - 200 OK)**
```json
{
  "success": true,
  "message": "Transaction Successful", 
  "payload": {
    "global_transaction_id": "9a5b...",
    "new_balance": 450.25
  }
}
```
*(Note: If a network retry occurs and the `reference_id` was already processed, the API will still return a `200 OK` with the exact same payload shape, safely ignoring the duplicate attempt).*

#### 2. Get balance
Returns the balance of a user based on their global_user_id.
- Method: `GET`
- URL: `/api/v1/wallet/balance/:id` (where `:id` is the user's `global_user_id`)

**Example Request (Axios)**
```javascript
const axios = require('axios');

async function fetchBalance(userId) {
  const response = await axios.get(
    `https://jigsaw-coin-api.vercel.app/api/v1/wallet/balance/${userId}`,
    { headers: { 'x-api-key': 'YOUR_RAW_API_KEY' } }
  );
  console.log("Balance:", response.data.payload.balance);
}
```

**Expected Payload (Success - 200 OK)**
```json
{
  "success": true,
  "message": "Balance Return",
  "payload": {
    "balance": 450.25
  }
}
```

#### 3. Get transaction history
Returns the transaction history array of a user based on their global_user_id.
- Method: `GET`
- URL: `/api/v1/wallet/history/:id` (where `:id` is the user's `global_user_id`)

**Example Request (Axios)**
```javascript
const axios = require('axios');

async function fetchHistory(userId) {
  const response = await axios.get(
    `https://jigsaw-coin-api.vercel.app/api/v1/wallet/history/${userId}`,
    { headers: { 'x-api-key': 'YOUR_RAW_API_KEY' } }
  );
  console.log("History:", response.data.payload);
}
```

**Expected Payload (Success - 200 OK)**
```json
{
  "success": true,
  "message": "Found history for the user",
  "payload": [
    {
      "id": "9a5b...",
      "app_id": "app-uuid-here",
      "amount": -100.5,
      "reference_id": "ORDER_12345",
      "created_at": "2026-05-15T12:00:00.000Z"
    }
  ]
}
```