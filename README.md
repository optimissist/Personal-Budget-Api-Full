# Personal Budget API
 
A REST API for envelope budgeting. Create envelopes with a balance, move money between them, and record transactions against them.
 
## Built With
 
- Node.js and Express
- PostgreSQL, using the `pg` library
- Swagger UI for API documentation
- Postman for testing
 
## Getting Started
 
### Prerequisites
 
- Node.js
- PostgreSQL
 
### Installation
 
1. Clone the repository and open the project folder.
2. Install the dependencies:
 
   ```bash
   npm install
   ```
 
3. Create a PostgreSQL database named `budget-api-full`.
4. Run `db/schema.sql` in that database to create the tables.
5. Run `db/seed.sql` to add starter data. This clears any existing envelopes and transactions first.
6. Copy `.env.example` to `.env` and fill in your values:
 
   ```
   PORT=3000
   DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/budget-api-full
   ```
 
7. Start the server:
 
   ```bash
   npm run dev
   ```
 
The API runs at `http://localhost:3000`.
 
## API Documentation
 
With the server running, open `http://localhost:3000/api-docs` to view and try every endpoint.
 
## Endpoints
 
### Envelopes
 
| Method | Path | Description |
|---|---|---|
| GET | `/envelopes` | Get all envelopes |
| POST | `/envelopes` | Create an envelope |
| GET | `/envelopes/:envelopeId` | Get one envelope |
| PUT | `/envelopes/:envelopeId` | Update an envelope |
| DELETE | `/envelopes/:envelopeId` | Delete an envelope and its transactions |
| POST | `/envelopes/transfers` | Move money between envelopes |
 
### Transactions
 
| Method | Path | Description |
|---|---|---|
| GET | `/transactions` | Get all transactions |
| POST | `/transactions` | Record a transaction and subtract it from its envelope |
| GET | `/transactions/:transactionId` | Get one transaction |
| PUT | `/transactions/:transactionId` | Update a transaction and adjust its envelope |
| DELETE | `/transactions/:transactionId` | Delete a transaction and refund its envelope |
 
## Request Bodies
 
Create or update an envelope (`title` and `balance` are required):
 
```json
{
  "title": "Groceries",
  "balance": 400
}
```
 
Transfer between envelopes (all fields are required):
 
```json
{
  "from_envelope_id": 1,
  "to_envelope_id": 2,
  "amount": 50
}
```
 
Create a transaction (`date` is optional and defaults to today):
 
```json
{
  "envelope_id": 1,
  "amount": 24.99,
  "recipient": "Whole Foods",
  "date": "2026-12-20"
}
```
 
Update a transaction (only `amount` is required):
 
```json
{
  "amount": 30,
  "recipient": "Whole Foods",
  "date": "2026-12-20"
}
```
 