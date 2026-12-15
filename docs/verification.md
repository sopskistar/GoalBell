# Verification record

Provider evidence checked 14 December 2026 on Solana mainnet; final production browser and accessibility checks ran 15 December 2026. Evidence files contain real provider responses and timestamps and no private keys.

## Provider proof

The read-only public address `vcGYZbvDid6cRUkCCqcWpBxow73TLpmY6ipmDUtrTF8` is indexed by [Solscan](https://solscan.io/account/vcGYZbvDid6cRUkCCqcWpBxow73TLpmY6ipmDUtrTF8). It is an inspection address, not a claim of ownership or an endorsement. The live results in [`evidence/live-assessment.json`](../evidence/live-assessment.json) and [`evidence/live-assessment-underfunded.json`](../evidence/live-assessment-underfunded.json) show real SOL/USDC balances, a CoinGecko price timestamp, a Jupiter quote and the deterministic goal result for user-selected $0.10 and $1.00 targets. Exact amounts change with the wallet and market. A production response is in [`evidence/production-assessment.json`](../evidence/production-assessment.json). Its $1 target was not yet achievable: market value $1.13, estimated accessible value $0.57, $0.43 remaining at the timestamp in the file.

## Automated tests

`npm run test`: 10 passing tests for achievable and underfunded goals, preservation, missing/stale data, USDC peg and decimals, frozen/unsupported assets, multiple holdings, amount parsing, eligible holdings, and conservative cent rounding. `tsc --noEmit`: pass. `npm run build`: pass. Next 16.5's build runner cannot parse TypeScript's `--showConfig` in this Node 26 environment, so its integrated type validation is disabled and the separate `tsc --noEmit` command is required.

## Browser checks

Chromium checked landing page widths 1920, 1440, 1280, 768, 430, 390 and 360. [`results.json`](../evidence/browser/results.json) records zero page errors and zero document overflow at each width. A continuous hero-to-footer-and-back internal scroll recording is saved under `evidence/browser/`; it is not the official demo. The local live goal flow saved an underfunded assessment at desktop and mobile widths. The public production browser flow created a $1 goal, edited it to $0.10, observed an achievable state, checked again, and found exactly one in-app alert. See [`production-results.json`](../evidence/browser/production-results.json), [production desktop notification](../evidence/browser/production-notification-1440.png), and [production mobile view](../evidence/browser/production-mobile-390.png). Reduced-motion mode reduced the phone animation to a negligible duration. The final production axe-core audit returned **zero WCAG A/AA violations** on the landing page and workspace at 1440px and 390px; see [`accessibility.json`](../evidence/browser/accessibility.json). A genuine saved assessment older than the 30-second quote window displayed ‘needs a fresh check’ and produced zero new alerts; see [`freshness-results.json`](../evidence/browser/freshness-results.json).

## Final credential checks · 15 December 2026 UTC

The corrected credentials supersede the earlier quota and Helius authorization failures. The production model and local clarification checks used the existing Responses API integration with no provider change.

| Check | Observed result |
| --- | --- |
| [Production AI](../evidence/interpretation.json) | At 21:25:30, gpt-4o-mini returned AI output with $1 for school, $0.20 retained, SOL only and no missing fields. The user confirms asset choices in the holdings form. |
| [Local clarification](../evidence/clarification.json) | The live model and route returned null for both missing amounts. The response asked for the laptop target and investment reserve. |
| Local Helius | Finalized mainnet getSlot returned 481954586 with HTTP 200. |
| [Production Helius](../evidence/helius-production.json) | At 21:24:55, the production getBalance request returned slot 481955533. A separate read-only assessment with three holdings returned HTTP 200. The log names Helius only after a successful response from its mainnet host. |
| TypeScript | Separate no-emit check passed after normalizing the Helius setting. |

The [existing scheduler record](../evidence/agent-history.json) contains 16 automatic assessments while the browser was closed. The [browser recovery record](../evidence/agent-browser.json) preserves the notification triggered by lowering the target and the subsequent deduplicated check. Verification reads the existing private state without invoking cron.

The existing verification goal recorded another scheduled achievable assessment at 21:25:29.736 UTC after the corrected credentials reached production.

## Scope and limitations

[Production](https://goalbell.vercel.app) uses Redis for saved goals, scheduled assessments and in-app notices. Recovery requires the same private browser token. Monitoring is scheduled every five minutes and depends on provider availability. Goals may use overlapping holdings. There is no email, push, trade execution, fiat withdrawal or local-currency conversion.
