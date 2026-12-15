# Research and sponsor fit

Checked 14 December 2026. GoalBell targets **Consumer Apps**: a person enters a real expense and gets a readable answer from wallet holdings, CoinGecko reference prices and Jupiter conversion quotes. The [official Consumer Apps listing](https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data/) calls for a simple everyday application whose CoinGecko data is core. The [official AI Agents listing](https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/) focuses on autonomous work; this build's browser-only polling and structured text parser are insufficient to claim that track's core agent capability. The [Seeker listing](https://superteam.fun/earn/listing/long-tail-seeker-mobile-apps-with-coingecko-data/) requires a native Android app using Mobile Wallet Adapter or Seeker Connect, so this web app is not eligible for that track.

The [official hackathon page](https://superteam.fun/earn/hackathon/long-tail) gives a 1–15 December build window. The [track details](https://superteam.fun/earn/listing/long-tail-consumer-apps-with-coingecko-data/) give the submission deadline as **15 December 2026, 23:59 UTC**. Requirements include a working live app or demo, public repository, up to three-minute public demo video, README, `.env.example`, two to four screenshots or GIFs, meaningful Solana use, core CoinGecko use and attribution wherever its data appears. A project enters one track. AI-assisted development is permitted by the official Builder Kit and AI tool setup. One project cannot be submitted to several tracks. Judging looks at usefulness, CoinGecko data in action, end-to-end execution, Solana integration, and design/demo. No prize eligibility is assumed.

[CoinGecko's price-alert guide](https://www.coingecko.com/learn/coingecko-crypto-price-alerts-portfolio) describes a token target price. [Coinbase price alerts](https://help.coinbase.com/en/coinbase/trading-and-funding/pricing-and-fees/what-are-price-alerts) likewise notify on asset movements. These are useful products; GoalBell asks a different question: whether the user's *actual wallet* can currently cover a *real expense*. [Solana's Radar winners](https://solana.com/ko/news/solana-radar-winners) include Reflect, a stablecoin exchange, and Pregame, a peer-to-peer sports betting consumer app. They demonstrate shipped financial and consumer workflows, but do not validate GoalBell's specific demand. [Qapital](https://www.qapital.com/saving/) and [Monzo Pots](https://monzo.com/blog/2018/08/02/pots-goals) show that named, amount-based savings goals are a familiar interface pattern. [Jupiter's pricing explanation](https://developers.jup.ag/blog/how-jupiter-prices-a-token) distinguishes a display price from a swap quote; that distinction is the key financial design decision here. No user complaint statistics were found and none are claimed.

## Seven product questions

1. **Who?** A Solana holder deciding when crypto can support a known expense or savings target.
2. **Insight?** Reference wallet value can differ from estimated conversion proceeds and from the amount left after a requested preservation constraint.
3. **Mechanism?** Verified wallet units → CoinGecko USD reference prices → Jupiter USDC quote minima → CoinGecko USDC/USD conversion → one deterministic affordability result.
4. **Return reason?** A goal changes as holdings, prices and routes change; users can check again, and the open browser polls every five minutes.
5. **Live outcome?** A real public wallet, current source timestamps, a real quote and an assessment for a user-entered target.
6. **Why sponsors?** Solana supplies holdings; CoinGecko provides the reference valuation and USD peg; Jupiter provides a conversion route. Removing one makes the answer incomplete.
7. **Five-second clarity?** “Stop watching prices. Start reaching goals.” plus a direct sentence on what GoalBell does.

## Integration references

- [Jupiter Swap V2](https://developers.jup.ag/docs/swap): keyless `/swap/v2/order` quote-only calls; 0.5 requests/second keyless; quote output incorporates Jupiter fees. Quotes are not swaps.
- [CoinGecko price API](https://docs.coingecko.com/reference/simple-price): asset IDs and Solana mint contract addresses, USD reference and last update timestamp.
- [Solana RPC](https://solana.com/docs/rpc): mainnet `getBalance`, `getAccountInfo`, `getTokenAccountsByOwner` with parsed token decimals.

## Limits that shaped the build

No credentials for a paid CoinGecko plan, Jupiter key, persistent database, scheduler, or AI model were present. The application uses public provider access and transparent structured parsing. It stores goals in the user's browser and checks while that browser is open and visible. It does not call that a server-side agent. Only USD goals are supported because no verified local-currency conversion provider was configured.
