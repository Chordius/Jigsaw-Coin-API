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
Returns a user's global ID by email.
* Method: `GET`
* URL: `/api/v1/user/lookup/:email`
* Auth: required (`x-api-key` header)
```bash
curl -H "x-api-key: <RAW_API_KEY>" \
https://jigsaw-coin-api.vercel.app/api/v1/user/lookup/jesaya@ftui.ac.id
```

#### 2. Register
Registers a user. This API will take the information of the email and password and register it for the global database. It then returns global_user_id. If the user already exists, it returns Status 409.
- Method: `POST`
- URL: `/api/v1/user/register`
- Body (JSON): `{ "email": "you@example.com", "password": "secret" }`

```bash
curl -X POST -H "Content-Type: application/json" -H "x-api-key: <RAW_API_KEY>" \
-d '{"email":"you@example.com","password":"secret"}' \
https://jigsaw-coin-api.vercel.app/api/v1/user/register
```

#### 3. Login
Login a user. This API will take the information of the email and compares the password given with the global database. It then returns global_user_id. If any email or password is wrong, it returns Status 401.
- Method: `POST`
- URL: `/api/v1/user/login`
- Body (JSON): `{ "email": "you@example.com", "password": "secret" }`

<br/>
<hr/>

### Wallet / Transactions (mounted under `/api/v1/wallet`)
These are endpoints which refer to getting and making transactions with the API. Your own application needs to accept and provide the information below to the API and let it do the work.

#### 1. Make a transaction
Removes or adds a user's balance based on their global_user_id.
- Method: `POST`
- URL: `/api/v1/wallet/transaction`
- Body (JSON):

```json
{
"global_user_id": "<user-uuid>",
"amount": -100.5,
"reference_id": "10 Pull From A Gacha Game."
}
```

Note the minus before the value means that the user balance will be deducted by amount.

#### 2. Get balance
Returns the balance of a user based on their global_user_id.
- Method: `GET`
- URL: `/api/v1/wallet/balance/:id` (where `:id` is the user's `global_user_id`)

#### 3. Get transaction history
Returns the transaction history array of a user based on their global_user_id.
- Method: `GET`
- URL: `/api/v1/wallet/history/:id` (where `:id` is the user's `global_user_id`)