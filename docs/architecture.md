# Architecture and assumptions

Next.js serves a consumer interface and two read-only API routes. `/api/assess` validates a goal and a public Solana address, reads mainnet SOL and parsed SPL balances, fetches CoinGecko reference prices and the USDC/USD rate, obtains Jupiter Swap V2 quote-only results for eligible tokens, and sends all inputs to `src/lib/engine.ts`. The engine is deterministic and independently tested.

```mermaid
flowchart LR
  A[Goal + public address] --> B[Solana mainnet RPC]
  B --> C[Verified raw units and decimals]
  C --> D[CoinGecko reference prices]
  C --> E[Jupiter USDC quotes]
  D --> F[Deterministic goal assessment]
  E --> F
  F --> G[Browser goal workspace]
  G --> H[In-app status alert]
```

A quote is for the full spendable amount of each asset. 0.01 SOL is left as a network fee reserve before obtaining a SOL quote. Accessible value uses the Jupiter output reduced by a 0.5% buffer; Jupiter's platform fee already appears in the quoted output and is not subtracted again. USDC holdings need no swap. CoinGecko's current USDC/USD value is applied rather than assuming a perfect peg. Asset raw units are multiplied using bigint fixed-point arithmetic and USD outputs are rounded down to cents. The target plus any user-confirmed original investment amount is required for an achievable result. Unsupported, frozen, stale, or unquoted assets are marked unavailable. An achievable result can use a verified subset that covers the target; missing eligible information otherwise produces unable-to-assess. The app does not estimate fiat off-ramp fees or guarantee simultaneous multi-asset execution.

CoinGecko responses are cached on one server instance for up to 20 seconds without changing their source timestamp. Prices older than 120 seconds and Jupiter quotes older than 30 seconds are rejected. Checks have a simple in-memory per-IP cap of 15 per ten minutes; production-grade distributed rate limiting requires a shared store. The public API has no mutation or transaction capability. Wallet connection reads the public key only. Inspecting a wallet is not ownership verification. No funds move and no private key is requested.

Goals, status changes and notifications are stored in browser localStorage. The visible tab checks every five minutes, plus an explicit Check now action. An alert appears for a current achievable assessment, and status changes are recorded once. Browser storage can be cleared, does not sync between devices and cannot support checks while the browser is closed. Multiple goals are assessed independently against potentially overlapping holdings; no funds are reserved. Only USD goals are supported. Natural language parsing is rule based and requires user confirmation; no model integration is claimed.
