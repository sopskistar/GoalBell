# GoalBell

**Stop watching token prices. Start tracking what your crypto can help you afford.**

An autonomous financial goal agent that turns everyday intentions into monitored, measurable goals using CoinGecko market intelligence, Solana mainnet holdings and Jupiter conversion estimates.

**CoinGecko API × Superteam — Long Tail Solana Hackathon | AI Agents**

[![Live application](https://img.shields.io/badge/Live_app-GoalBell-245743?style=flat-square)](https://goalbell.vercel.app/) [![Solana mainnet](https://img.shields.io/badge/Solana-Mainnet-7655CA?style=flat-square)](https://goalbell.vercel.app/workspace?new) [![MIT License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square)](LICENSE)

[**Launch GoalBell**](https://goalbell.vercel.app/) · [**Watch the 2:08 demo**](https://windw5nf4g1psowa.public.blob.vercel-storage.com/GoalBell-Official-Demo.mp4) · [**Try the workspace**](https://goalbell.vercel.app/workspace?new) · [**Inspect verification evidence**](evidence/)

[![GoalBell — production desktop experience](demo/screenshots/01-hero.png)](https://goalbell.vercel.app/)

## Official Product Demo — Judge Walkthrough

[![Play the GoalBell judge walkthrough, 2 minutes 8 seconds](public/goalbell-demo.webp)](https://windw5nf4g1psowa.public.blob.vercel-storage.com/GoalBell-Official-Demo.mp4)

**[▶ Watch the official demo](https://windw5nf4g1psowa.public.blob.vercel-storage.com/GoalBell-Official-Demo.mp4)** · 2 minutes 8 seconds · Full HD

See GoalBell in action: genuine AI-powered goal interpretation, CoinGecko market intelligence, Solana mainnet holdings, Jupiter conversion estimates and autonomous financial goal monitoring.

*An improved post-submission presentation of the originally submitted product.* [Download the original MP4](https://github.com/sopskistar/GoalBell/releases/download/demo-walkthrough/GoalBell-Official-Demo.mp4)

> **Read-only mainnet release:** GoalBell does not execute trades, hold funds or guarantee conversion proceeds. Notifications are in-app only.

## The problem

A price alert tells you when a token reaches a number. It does not tell you whether your holdings can pay for school, rent or a laptop while preserving the amount you want to keep.

GoalBell turns a plain-language financial intention into a confirmed goal, evaluates it against live wallet and market data, and keeps monitoring it after the browser closes. When the assessment enters the achievable state, the agent records an in-app notification.

## What makes GoalBell different

- **Goals, not arbitrary price thresholds.** Monitor a school fee, rent payment or purchase while preserving a user-defined amount.
- **Accessible value, not just portfolio value.** Combine independent reference prices with actual balances and route-dependent conversion estimates.
- **AI interpretation, deterministic financial decisions.** The model interprets the intention; a tested engine evaluates the confirmed goal.
- **Autonomy beyond the browser.** Scheduled server-side checks persist assessments and deduplicated notices.
- **User control, not custody.** Confirm asset restrictions, edit goals and pause or resume monitoring without granting signing authority.

## Explore the product in 60 seconds

| Experience | What to try |
| --- | --- |
| [Describe a goal](https://goalbell.vercel.app/workspace?new) | Enter a financial intention and review the structured interpretation. |
| Assess holdings | Inspect eligible SOL and SPL balances, reference prices and accessible estimates. |
| Save and monitor | Save a confirmed goal and inspect persistent agent history. |
| Review notifications | Inspect recorded goal-state changes and pause or resume monitoring. |
| [Official demo](https://windw5nf4g1psowa.public.blob.vercel-storage.com/GoalBell-Official-Demo.mp4) | Watch the complete 2:08 walkthrough. |
| [Verification evidence](evidence/) | Inspect recorded production assessments and scheduled checks. |

## Production verification at a glance

| Production evidence | Result |
| --- | --- |
| Automatic assessments with browser closed | [16 documented scheduled checks](evidence/agent-history.json) |
| Monitoring cadence | Every five minutes |
| Financial engine tests | 10/10 passed |
| Notification test | [One notice, no duplicates on recheck](evidence/agent-browser.json) |
| Network | Solana mainnet |
| Model | [OpenAI gpt-4o-mini, verified in production](evidence/interpretation.json) |

## From financial intention to autonomous monitoring

### 01 — Describe a goal

> Save $1 for school using only SOL while keeping $0.20.

The model extracts the target, retained amount and eligible asset. Missing information triggers clarification instead of invented financial assumptions. The user reviews the USD fields and explicitly selects asset restrictions before saving.

![Genuine model interpretation](demo/screenshots/04-interpret.png)

[Production model response](evidence/interpretation.json) · [Clarification test](evidence/clarification.json)

### 02 — Understand what your holdings can actually support

CoinGecko reference prices establish market value. Solana mainnet balances establish what the wallet holds. Jupiter conversion quotes estimate accessible value. The deterministic engine evaluates the confirmed goal against these inputs.

In a separate saved-goal verification, the wallet's market value exceeded the target, but its accessible estimate did not:

| Initial saved assessment · December 15, 2026, 19:29:22 UTC | USD |
| --- | ---: |
| Reference market value | $1.15 |
| Estimated accessible funds | $0.58 |
| Goal target | $1.00 |
| Result | Underfunded |

![Underfunded goal assessment](demo/screenshots/06-underfunded.png)

[Initial assessment record](evidence/agent-initial.json) · [Holdings and provider evidence](demo/screenshots/07-holdings.png)

### 03 — Let the agent keep watch

Save the goal and close the browser. The external scheduler continues to trigger server-side assessments. Reopen the same browser profile to inspect persistent history, recent checks and notifications.

![Autonomous agent activity](demo/screenshots/09-agent.png)

![Genuine scheduled execution history](demo/screenshots/10-scheduled.png)

### 04 — Know when a goal becomes achievable

For the notification verification, the test target was deliberately lowered from $1.00 to $0.10. The agent recorded one notice; a subsequent check did not duplicate it. This demonstrates a target change, not a market-driven threshold crossing.

![Verified in-app notification](demo/screenshots/12-notification.png)

Users can [pause](demo/screenshots/13-paused.png) and [resume](demo/screenshots/14-resumed.png) monitoring at any time.

## CoinGecko is part of the decision mechanism

| Integration | Role in the agent |
| --- | --- |
| CoinGecko API | Reference USD prices by verified coin ID or Solana mint, USDC/USD conversion rate and price timestamps |
| Solana / Helius | Actual mainnet SOL and SPL balances, decimals and frozen status |
| Jupiter Swap V2 | Quote-only conversion routes into USDC |
| OpenAI | Structured interpretation and clarification of financial intentions |
| Upstash Redis | Persistent goals, assessment history, notification state and execution locks |
| cron-job.org | Authenticated scheduled execution independent of the browser |

CoinGecko is a financial input, not a decorative price feed. The agent uses its reference valuations alongside on-chain holdings and executable conversion estimates to determine whether a goal is achievable.

![Live holdings and provider data](demo/screenshots/07-holdings.png)

## Solana data and agent architecture

```mermaid
flowchart LR
  Text[Financial intention] --> AI[Model interpretation]
  AI --> Review[User confirms goal]
  Review --> Store[(Redis)]
  Timer[Five-minute scheduler] --> Worker[Authenticated cron endpoint]
  Store --> Worker
  Worker --> Solana[Solana balances]
  Worker --> CG[CoinGecko prices]
  Worker --> Jupiter[Jupiter quotes]
  Solana --> Engine[Deterministic assessment]
  CG --> Engine
  Jupiter --> Engine
  Engine --> Store
  Engine --> Notice[Deduplicated in-app notice]
  Notice --> Store
  Store --> UI[Goal workspace]
```

The model interprets intentions; it does not calculate financial outcomes or control funds. The [assessment engine](src/lib/engine.ts) evaluates eligible accessible USD against the confirmed target plus retained USD, rounds down per asset and requires fresh inputs.

The [provider layer](src/lib/providers.ts) reserves 0.01 SOL for potential fees, excludes frozen balances and unverified Token-2022 transfers, and applies a 0.5% buffer to quoted output. Eligible USDC requires no swap. Market value covers eligible assets with usable data, not necessarily the entire portfolio.

The [agent store](src/lib/agent-store.ts) retains the latest assessment and up to 50 check events and 50 notices per goal. The [cron endpoint](app/api/agent/cron/route.ts) authenticates requests and acquires a Redis lock. Paused goals leave the active index. Manual and scheduled checks are labeled separately.

## Proof, not promises

All records below are from the project's verification work on December 15, 2026 (UTC).

| Verification | Evidence |
| --- | --- |
| Genuine AI interpretation | [Model response](evidence/interpretation.json), [local clarification test](evidence/clarification.json) |
| Helius mainnet connectivity | [Runtime log and assessment](evidence/helius-production.json), slot 481955533 |
| Wallet and quote assessment | [Initial saved check](evidence/agent-initial.json) |
| Independent execution | [16 scheduled checks](evidence/agent-history.json), 19:30:54.581–20:45:38.714 UTC; verifier did not invoke cron |
| Private goal isolation | [Agent history verification](evidence/agent-history.json); unrelated token listed zero records and received HTTP 404 for known goal |
| Notification deduplication | [Browser verification](evidence/agent-browser.json) |
| Responsive quality | [Chromium results](evidence/responsive.json), five widths from 390 to 1920 CSS pixels; no page exceptions or horizontal overflow in final samples |

The Helius verification is a separate assessment: three holdings, $1.14 market value and $0.58 accessible estimate. [Sanitized production evidence](demo/screenshots/19-helius.png).

## Designed for everyday use

| Mobile landing | Mobile workspace |
| --- | --- |
| ![Mobile landing](demo/screenshots/15-mobile.png) | ![Mobile workspace](demo/screenshots/16-mobile-workspace.png) |

[Full desktop landing](demo/screenshots/02-landing.png) · [Complete screenshot gallery and written demo](demo/README.md)

## Run locally

Use Node.js 24 and npm.

```bash
git clone https://github.com/sopskistar/GoalBell.git
cd GoalBell
npm ci
cp .env.example .env.local
# Configure server-side credentials in .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use an isolated development Redis store.

| Server variable | Purpose |
| --- | --- |
| `COINGECKO_API_KEY` or `COINGECKO_PRO_API_KEY` | CoinGecko Pro access; otherwise public API |
| `HELIUS_API_KEY` | Bare key or full mainnet RPC URL; public fallback on HTTP 401/403 |
| `SOLANA_RPC_URL` | Optional explicit RPC override |
| `JUPITER_API_KEY` | Swap V2 quotes |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Persistent agent state |
| `OPENAI_API_KEY`, optional `OPENAI_MODEL` | Model interpretation; default gpt-4o-mini |
| `CRON_SECRET` | Scheduler bearer credential |

For an independent deployment, configure a five-minute GET request to `/api/agent/cron` with an `Authorization: Bearer` header containing your deployment's cron secret. Keep all credentials server-side and out of Git.

### Tests

```bash
npm test
npx tsc --noEmit
npm run build
npx playwright install chromium
```

All ten financial engine tests, TypeScript and production build passed. Run TypeScript separately because the build skips type validation.

Production verification scripts are available below. They target production by default; the first can create or reuse a private test goal and perform a manual check. Keep its ignored access token private. The screenshot script's default mode edits the test target and toggles monitoring; `--interpret` makes a model request.

```bash
node scripts/agent-production-check.cjs
node scripts/agent-history.cjs
node scripts/agent-screenshots.cjs --matrix
```

## Security and operating boundaries

- Read-only, non-custodial: no private keys, signing authority, trade execution or fiat withdrawal.
- Public wallet inspection does not establish ownership. Private goals use a browser-generated bearer token indexed server-side by its SHA-256 hash; loss of browser storage can prevent recovery.
- Quotes expire after 30 seconds and reference prices after two minutes. Estimates are not guaranteed proceeds; independent goals may count the same funds.
- Notifications are in-app only. The scheduler processes at most 15 active IDs per invocation without pagination and depends on provider availability. Interpretation rate limiting is per server instance.
- A labeled structured parser remains available when model access fails.

## What's next

Potential next steps include more reliable scheduling at scale, opt-in external notification channels and usability research with people saving toward everyday expenses. These are future directions, not shipped features or demonstrated commercial traction.

## License

[MIT](LICENSE)

---

<div align="center">

**One goal. Real data. An agent that keeps watch.**

[Try GoalBell](https://goalbell.vercel.app/)

Data by CoinGecko API. Built with Solana, Helius, Jupiter, OpenAI and Upstash.

</div>
