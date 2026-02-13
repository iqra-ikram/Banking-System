---
title: Banking Backend
emoji: 🏦
colorFrom: green
colorTo: blue
sdk: docker
pinned: false
app_port: 7860
---

# Banking API

A FastAPI-based banking API with authentication and money transfer functionality.

## Features

- **User Authentication**: Authenticate users with name and PIN
- **Bank Transfers**: Transfer money between accounts
- **Balance Management**: Automatic balance updates after transfers
- **Error Handling**: Comprehensive validation and error messages

## Sample Users

The API comes pre-populated with test users:

| Name    | PIN  | Initial Balance |
|---------|------|-----------------|
| Alice   | 1234 | $5,000.00       |
| Bob     | 5678 | $3,000.00       |
| Charlie | 9012 | $1,000.00       |

## Installation

1. Install dependencies:
```bash
uv sync
```

## Running the Server

Start the development server:
```bash
uvicorn main:app --reload
```

Or simply run:
```bash
python main.py
```

The API will be available at: `http://localhost:8000`

Interactive API documentation (Swagger UI): `http://localhost:8000/docs`

## API Endpoints

### 1. POST /authenticate

Authenticate a user and retrieve account information.

**Request Body:**
```json
{
  "name": "Alice",
  "pin_number": "1234"
}
```

**Response (200 OK):**
```json
{
  "name": "Alice",
  "bank_balance": 5000.00,
  "message": "Authentication successful. Welcome, Alice!"
}
```

**Error Response (401 Unauthorized):**
```json
{
  "detail": "Invalid credentials. Please check your name and PIN."
}
```

### 2. POST /bank-transfer

Transfer money from one account to another.

**Request Body:**
```json
{
  "sender_name": "Alice",
  "sender_pin": "1234",
  "recipient_name": "Bob",
  "amount": 500.00
}
```

**Response (200 OK):**
```json
{
  "message": "Transfer successful!",
  "sender_name": "Alice",
  "sender_new_balance": 4500.00,
  "recipient_name": "Bob",
  "recipient_new_balance": 3500.00,
  "amount_transferred": 500.00
}
```

**Error Responses:**
- `401 Unauthorized`: Invalid sender credentials
- `404 Not Found`: Recipient not found
- `400 Bad Request`: Insufficient funds or invalid transfer

### 3. GET /users

List all users and their balances (for testing purposes).

**Response:**
```json
{
  "users": [
    {"name": "Alice", "balance": 5000.00},
    {"name": "Bob", "balance": 3000.00},
    {"name": "Charlie", "balance": 1000.00}
  ]
}
```

## Testing Example

Here's a complete workflow to test the API:

### Step 1: Authenticate as Alice
```bash
curl -X POST http://localhost:8000/authenticate \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "pin_number": "1234"}'
```

### Step 2: Transfer $500 from Alice to Bob
```bash
curl -X POST http://localhost:8000/bank-transfer \
  -H "Content-Type: application/json" \
  -d '{
    "sender_name": "Alice",
    "sender_pin": "1234",
    "recipient_name": "Bob",
    "amount": 500.00
  }'
```

### Step 3: Authenticate as Bob to verify the transfer
```bash
curl -X POST http://localhost:8000/authenticate \
  -H "Content-Type: application/json" \
  -d '{"name": "Bob", "pin_number": "5678"}'
```

You should see Bob's balance increased by $500.

## Using Swagger UI

For easier testing, visit `http://localhost:8000/docs` after starting the server. This provides an interactive interface to test all endpoints.

## Important Notes

⚠️ **This implementation uses an in-memory database**. All data will be reset when the server restarts. For production use, integrate a real database (PostgreSQL, MongoDB, etc.).

## Project Structure

```
backend/
├── main.py           # Main API implementation
├── pyproject.toml    # Project dependencies
├── README.md         # This file
└── .venv/           # Virtual environment (created by uv)
```
