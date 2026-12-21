# Path Payment Router

An Express API and web interface for querying **Stellar DEX (SDEX)** conversion paths using Horizon's `strictSendPaths` and `strictReceivePaths` endpoints, calculating slippage-adjusted minimums, and building unsigned `pathPaymentStrictSend` transaction XDRs.

## Features
- Queries and sorts `strictSendPaths` by highest `destination_amount` with implied exchange rate and configurable slippage
- Supports `strictReceivePaths` quotes sorted by lowest `source_amount`
- Builds unsigned `pathPaymentStrictSend` base64 transaction XDRs ready for wallet signing
- Minimal web UI to test quotes interactively

## Project Structure
- `server.js` — Quote and swap XDR builder API
- `public/index.html` — Quote lookup interface
- `package.json` — Project dependencies and scripts

## Setup & Run
```bash
npm install
npm start
```
Open `http://localhost:3105` in your browser.

## API Endpoints
- `GET /api/quote?amount=10&destCode=SRT&destIssuer=G...&slippagePct=1` — Strict-send quote
- `GET /api/quote-receive?destAmount=10&destCode=SRT&destIssuer=G...` — Strict-receive quote
- `POST /api/swap` — Build an unsigned `pathPaymentStrictSend` XDR

## Network
- **Horizon:** `https://horizon-testnet.stellar.org`
