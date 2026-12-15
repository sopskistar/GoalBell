# GoalBell · AI Agents

[Open GoalBell](https://goalbell.vercel.app/) · [Try the workspace](https://goalbell.vercel.app/workspace?new) · [Production walkthrough](demo/README.md)

**Can I afford my goal with the crypto I can actually convert?** GoalBell watches a public Solana wallet against a confirmed USD target. Its agent checks balances and conversion routes on a schedule, remembers earlier assessments and records an in-app notice when a goal becomes achievable. It has no signing authority.

![GoalBell on desktop](demo/screenshots/01-hero.png)

## From intention to evidence

1. Describe a goal, such as “Notify me when I can afford a laptop for $900 while keeping $200.” The [interpreter](app/api/interpret/route.ts) calls the OpenAI Responses API with a strict schema for the intention, amount, currency, retained amount, eligible symbols, notification condition and missing details. It requests clarification for unknown amounts or a non-USD target. Review the USD fields, inspect holdings and explicitly select any asset restrictions before saving. Extracted symbols and free-form conditions do not automatically become trading rules.
2. [Solana mainnet](src/lib/providers.ts) supplies SOL and SPL balances in raw units. GoalBell reserves 0.01 SOL for potential fees and excludes frozen balances and unverified Token-2022 transfers. Anyone can inspect a public address. This does not establish ownership.
3. CoinGecko supplies reference prices by ID or mint and the USDC/USD rate. Jupiter Swap V2 supplies quote-only routes into USDC. GoalBell applies a conservative 0.5% buffer to quoted output. Existing eligible USDC needs no swap.
4. The [deterministic engine](src/lib/engine.ts) compares estimated accessible USD against target plus retained USD. It rounds down per asset, requires fresh inputs and distinguishes achievable, underfunded, stale and unavailable results. The market total covers eligible assets with usable data. It can differ from a wallet's entire portfolio value.
5. Save a goal and close the browser. Reopen the same browser profile to see the latest assessment, history, alerts and pause or resume controls.

## How the agent keeps working

```mermaid
flowchart LR
  Text[Goal description] --> Draft[OpenAI or labeled parser]
  Draft --> Review[User confirms constraints]
  Review --> Store[(Upstash Redis)]
  Timer[cron-job.org every five minutes] --> Worker[Authenticated GET /api/agent/cron]
  Store --> Worker
  Worker --> Data[Solana + CoinGecko + Jupiter]
  Data --> Engine[Deterministic assessment]
  Engine --> Store
  Engine --> Notice[In-app notice on entry to achievable]
  Notice --> Store
  Store --> UI[Private workspace]
```

The browser creates a random bearer token and keeps it locally. The server indexes records by its SHA-256 hash. Loss of browser storage can prevent recovery. The [agent store](src/lib/agent-store.ts) persists the latest assessment, timestamps, up to 50 check events and 50 notices per goal. A paused goal leaves the active index. The [cron handler](app/api/agent/cron/route.ts) verifies the existing bearer secret and acquires a Redis lock. The visible workspace can also request checks. Manual and scheduled events are labeled separately.

## Production verification · 15 December 2026 UTC

- **OpenAI** — [Production interpretation](evidence/interpretation.json) returned `source: ai` from `gpt-4o-mini`. The school savings request yielded a $1 target, $0.20 retained and SOL as the only eligible symbol. [See the confirmation form](demo/screenshots/04-interpret.png). A [local request to the same handler](evidence/clarification.json) left both unknown amounts empty and requested clarification. The structured parser remains available if model access fails.
- **Helius** — The [production runtime log and assessment](evidence/helius-production.json) show a mainnet balance response at slot 481955533 and three holdings. [View the sanitized evidence](demo/screenshots/19-helius.png). Public RPC remains available if Helius rejects authentication.
- **Wallet and conversion** — The [first saved check](evidence/agent-initial.json) observed three mainnet holdings at 19:29:22 UTC. CoinGecko and a Jupiter SOL route yielded $1.15 market value and $0.58 estimated accessible value against a $1 target.
- **Autonomy** — The [isolated record](evidence/agent-history.json) shows 16 scheduled underfunded assessments from 19:30:54.581 through 20:45:38.714 UTC with no browser running for this goal. The second check was at 19:35:27.908. The verifier never called cron. An unrelated token listed zero records and received HTTP 404 on a check of the known goal.
- **Notification** — Editing the target from $1 to $0.10 produced [one in-app notice](demo/screenshots/12-notification.png). [Rechecking the achievable goal](evidence/agent-browser.json) preserved the same notification. This was an intentional target change, with no evidence of a market-driven crossing.
- **Browser** — [Agent activity](demo/screenshots/09-agent.png) · [Scheduled events](demo/screenshots/10-scheduled.png) · [Holdings and providers](demo/screenshots/07-holdings.png) · [Mobile workspace](demo/screenshots/16-mobile-workspace.png).
- **Responsive QA** — [Chromium samples](evidence/responsive.json) at 1920, 1440, 1280, 768 and 390 CSS pixels showed no page exceptions or document overflow on the landing page or goal detail. Landing animations advanced across frames and stopped under reduced motion. Initial capture attempts needed retries for imagery and workspace loading.

## Run locally

Use Node.js 24 and npm. From the repository root run the following commands.

```bash
npm ci
cp .env.example .env.local
# Populate the server-side configuration, then start Next.js
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Use an isolated development store for testing. Never put credentials in the browser or commit environment files.

| Server variable | Purpose |
| --- | --- |
| `COINGECKO_API_KEY` or `COINGECKO_PRO_API_KEY` | CoinGecko Pro, otherwise public API |
| `HELIUS_API_KEY` | Bare key or full Helius mainnet URL with public fallback on HTTP 401 or 403 |
| `SOLANA_RPC_URL` | Optional explicit override that bypasses Helius selection |
| `JUPITER_API_KEY` | Swap V2 quotes |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Private persistence and monitoring |
| `OPENAI_API_KEY`, optional `OPENAI_MODEL` | Model interpretation, default gpt-4o-mini |
| `CRON_SECRET` | Must match the external scheduler's bearer credential |

### Checks

```bash
npm test
npx tsc --noEmit
npm run build
npx playwright install chromium
```

All 10 engine tests passed, along with the separate TypeScript check and production build. The build skips type validation, so keep the separate check.

The following scripts use **production** by default. The first creates or reuses a private test goal and requests a manual assessment. The second reads its history and verifies token isolation. Keep the ignored local token private. The screenshot tool's default mode edits the verification target and toggles monitoring. Its separate `--interpret` mode makes a model request and `--matrix` checks responsive layouts.

```bash
node scripts/agent-production-check.cjs
node scripts/agent-history.cjs
node scripts/agent-screenshots.cjs --matrix
```

## Limits

USD estimates can change before conversion. Quotes expire after 30 seconds and reference prices after two minutes. Goals can count the same assets independently. No funds are reserved, traded or transferred. Alerts are in-app only. Background checks depend on provider limits and scheduler availability. The current worker processes at most 15 active IDs per invocation without pagination. Interpretation rate limiting is per server instance. Earlier implementation notes in docs describe previous milestones.

Data by CoinGecko API. Built with Solana, Jupiter, Upstash and OpenAI.
