# GoalBell · Written demo guide

## Official Product Demo — Judge Walkthrough

[![Watch the Full HD GoalBell walkthrough](../public/goalbell-demo.webp)](https://windw5nf4g1psowa.public.blob.vercel-storage.com/GoalBell-Official-Demo.mp4)

**[Watch in your browser](https://windw5nf4g1psowa.public.blob.vercel-storage.com/GoalBell-Official-Demo.mp4)** · 2 minutes 8 seconds · 1920 × 1080 · [Download MP4](https://github.com/sopskistar/GoalBell/releases/download/demo-walkthrough/GoalBell-Official-Demo.mp4)

This improved post-submission presentation shows the originally submitted product. The storyboard and narration below are the earlier planning notes. Their timings differ from the finished video.

## Storyboard

| Time | Screenshots | Direction |
| --- | --- | --- |
| 0–8 s | 01, 02 | Start on the hero. Move down to the real-life goals. |
| 8–20 s | 03, 04, 05 | Show the AI interpretation label, $1 target and $0.20 reserve. Show the separate saved verification goal. |
| 20–36 s | 19, 07, 06 | Show the production Helius slot, then SOL, the provider timestamps and the conversion route. Compare the two dollar figures. |
| 36–49 s | 10, 11 | Highlight consecutive scheduled rows and their UTC times. |
| 49–62 s | 08, 12 | Explain the deliberate target edit before showing the alert. |
| 62–75 s | 09, 13, 14, 18 | Show pause, resume and the request for a fresh assessment. |
| 75–84 s | 15, 16, 17 | End with the mobile experience and the public URL. |

## Narration

One male voice, deep and clear. Project confidently. Pause between the two amounts.

“Can my crypto actually pay for my goal? GoalBell answers that question with the money I could access today.

I want to save one dollar for school using only SOL, while keeping twenty cents. OpenAI extracts those details. I confirm the amounts and choose which holdings count.

Now look at a separate saved goal. GoalBell reads a public Solana wallet through Helius. CoinGecko prices the assets. Jupiter estimates a route into USDC. Here the market value is one dollar and fourteen cents. The accessible estimate? Fifty-eight cents. The goal is still out of reach.

I can close the browser. The agent keeps checking. Each scheduled row shows another assessment saved on the server.

For this test, I lowered the target to ten cents. That change triggered one alert. Checking again produced no duplicate.

I can pause monitoring, resume it, and see when an estimate needs refreshing. GoalBell never signs a transaction or moves my funds.

One goal. A check I can inspect. And an agent that keeps watch. Try GoalBell at goalbell dot vercel dot app.”

## Screenshot manifest

[Absolute Ubuntu and Windows paths](paths.txt) · Production Chromium captures at 2× pixel density. Browser timestamps use UTC.

- [01-hero.png](screenshots/01-hero.png) — Desktop hero and goal prompt
- [02-landing.png](screenshots/02-landing.png) — Full landing page with examples and provider explanations
- [03-create.png](screenshots/03-create.png) — Plain-language input before interpretation
- [04-interpret.png](screenshots/04-interpret.png) — Live OpenAI interpretation of the school savings target and reserve
- [05-saved.png](screenshots/05-saved.png) — Saved private goal recovered from Redis
- [06-underfunded.png](screenshots/06-underfunded.png) — One-dollar target, underfunded despite higher market value
- [07-holdings.png](screenshots/07-holdings.png) — Solana balances, CoinGecko IDs and timestamps, Jupiter route and excluded asset
- [08-achievable.png](screenshots/08-achievable.png) — Ten-cent target after an explicit edit, now achievable
- [09-agent.png](screenshots/09-agent.png) — Agent activity and recent checks
- [10-scheduled.png](screenshots/10-scheduled.png) — Scheduled checks from the isolated goal, displayed in UTC
- [11-history.png](screenshots/11-history.png) — Persistent assessment history
- [12-notification.png](screenshots/12-notification.png) — One in-app notification after editing the target
- [13-paused.png](screenshots/13-paused.png) — Paused state and resume control
- [14-resumed.png](screenshots/14-resumed.png) — Active state after resuming
- [15-mobile.png](screenshots/15-mobile.png) — Mobile landing page
- [16-mobile-workspace.png](screenshots/16-mobile-workspace.png) — Mobile workspace and assessment
- [17-tablet.png](screenshots/17-tablet.png) — Tablet landing page
- [18-expired.png](screenshots/18-expired.png) — Expired assessment requesting fresh data

- [19-helius.png](screenshots/19-helius.png) — Browser view of a sanitized Vercel runtime log extract and production assessment summary. This is supporting evidence outside the product interface.

### Presentation preview

These captures show the Watch Demo placement in a local production build. The original submission screenshots above are preserved.

- [Desktop hero](screenshots/20-watch-desktop.png)
- [Mobile hero](screenshots/21-watch-mobile.png)

[Existing recording](../evidence/browser/page@b41b220cb9decb73d8adb26b0d596bb3.webm) preserved from the clone. No new video or audio was created.
