# 05. Path Payment Router

> **Status:** Incomplete / Starter Project (Intentional TODOs for developers to complete)  
> **Network:** Stellar Testnet (`https://horizon-testnet.stellar.org`)  
> **Faucet:** `https://friendbot.stellar.org?addr=<PUBLIC_KEY>`

## Overview
Express API and basic UI to query Stellar SDEX `strictSendPaths` quotes and prepare swap transactions.

## Project Structure
- `server.js`
- `public/index.html`
- `package.json`

## Setup & Run
```bash
npm install
npm start
```

## Incomplete Parts / Known Issues (Developer Tasks)
Please inspect the codebase and resolve the following items to complete this project:

1. **Sort & enrich quote results** — `server.js`
   - Sort by best `destination_amount`, show implied exchange rate, and include `destMin` with configurable slippage.
2. **Implement `POST /api/swap` XDR builder** — `server.js`
   - Construct an unsigned `pathPaymentStrictSend` transaction envelope and return its base64 XDR.
3. **Support strict-receive quotes** — `server.js`
   - Add `GET /api/quote-receive` using `horizon.strictReceivePaths(...)`.

## Optional Stretch Goals
- Render intermediate hop path assets visually in the UI
