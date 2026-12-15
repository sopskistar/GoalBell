# GoalBell

## Stop watching prices. Start reaching goals.

![GoalBell desktop experience](evidence/browser/home-1440.png)

GoalBell helps people turn cryptocurrency holdings into real-life financial goals. Built with CoinGecko, Solana and Jupiter, it checks what users hold, what their crypto is worth and how much they could actually access before telling them whether a goal is achievable.

**Live application:** [goalbell.vercel.app](https://goalbell.vercel.app). **Local preview:** `npm install && npm run dev`, then open `http://localhost:3000`.

### Why it exists

A token price alert asks you to choose a price. A real-life goal asks a different question: “Can my current holdings pay for this?” Multiple tokens, route availability and the amount someone wants to keep make the answer harder than a portfolio balance suggests. GoalBell connects the goal to actual wallet data and current conversion estimates.

### What works

1. Describe a goal in plain language, then confirm the name and USD amount. A structured parser flags missing amounts; it is **not** an AI model.
2. Enter any public Solana wallet address, or connect a compatible browser wallet to fill the address. Public inspection never proves ownership.
3. GoalBell reads SOL and SPL holdings from **Solana mainnet**, including token decimals and frozen status. It leaves 0.01 SOL out of a prospective SOL conversion to account for possible transaction costs. Token-2022 assets are shown but excluded from accessible value until their extension rules can be verified.
4. **CoinGecko** supplies USD reference prices by verified ID or Solana mint and the USDC/USD conversion rate, with update timestamps.
5. **Jupiter Swap V2** supplies quote-only USDC conversion options for transfer-eligible assets. The assessment uses a conservative 0.5% reduction of quote output. No quote is presented as an executed swap.
6. One deterministic financial engine compares the target plus any user-confirmed amount to retain with the estimated accessible value. It distinguishes achievable, not yet, stale and unavailable states.
7. Goals, meaningful status changes and in-app alerts are saved in this browser. The page checks every five minutes while open and visible, and Check now uses the same engine.

Goals are assessed independently. Two goals can refer to the same wallet funds; GoalBell does not reserve or lock them. No transaction or fiat withdrawal is implemented.

### Architecture

```mermaid
flowchart LR
  Goal[Confirmed USD goal] --> Engine[Deterministic assessment]
  Wallet[Solana mainnet holdings] --> Engine
  Prices[CoinGecko reference prices + USDC/USD] --> Engine
  Quotes[Jupiter Swap V2 USDC quotes] --> Engine
  Engine --> Workspace[Goal progress + evidence]
  Workspace --> Alerts[Browser-saved in-app alert]
```

See [architecture and calculation assumptions](docs/architecture.md), [research and sponsor fit](docs/research.md), and the [official demo plan](docs/demo-plan.md). The official demo is deliberately unproduced pending frontend approval.

### Screenshots and evidence

- [Desktop landing page](evidence/browser/home-1440.png)
- [Mobile landing page](evidence/browser/home-390.png)
- [Production mobile goal view](evidence/browser/production-mobile-390.png) and [genuine in-app alert](evidence/browser/production-notification-1440.png)
- [Goal workspace](evidence/browser/workspace-1440.png)
- [Goal creation](evidence/browser/create-goal-1440.png)
- [Internal continuous scroll browser recording](evidence/browser/page@b41b220cb9decb73d8adb26b0d596bb3.webm)
- [Browser acceptance results](evidence/browser/results.json), [accessibility audit](evidence/browser/accessibility.json), and [freshness check](evidence/browser/freshness-results.json)
- [Live achievable assessment](evidence/live-assessment.json), [live underfunded assessment](evidence/live-assessment-underfunded.json), and [production assessment](evidence/production-assessment.json)

### Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Optional server-side variables are `COINGECKO_API_KEY`, `JUPITER_API_KEY`, and `SOLANA_RPC_URL`. Keys are never shipped to the client. Without paid keys, public provider limits and availability apply. The application requires outbound access to CoinGecko, Solana RPC and Jupiter. No seed phrase or private key is needed.

```bash
npm run test
./node_modules/.bin/tsc --noEmit
npm run build
```

### Verification

Ten financial engine tests pass. TypeScript and the production build pass. Chromium checked seven responsive widths without page errors or horizontal overflow. The final axe-core pass found zero WCAG A/AA violations on desktop and mobile landing and workspace views. A production browser flow verified both underfunded and achievable states and exactly one real alert after a repeat check. See [verification details](docs/verification.md).

### Security and current limits

The API accepts a public address and validated goal only; it has no transaction endpoint. A small in-memory per-IP rate cap protects public providers within a single server instance. Browser storage is local to one browser, so goals do not sync between devices and checks stop when the page closes. There is no email, push, persistent background job, savings transfer, verified fiat off-ramp, local-currency conversion, cost-basis inference or AI model. Quotes can change; multiple quotes are not a promise of simultaneous execution. A distributed rate limiter, persistent scheduler, verified token extension support and a model-backed interpreter are future work.

**Data by CoinGecko API.** Powered by CoinGecko, Jupiter and Solana. No endorsement or guaranteed outcome is implied.
