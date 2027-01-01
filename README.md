# Bromer

Bromer is a generational translator: Bro + Boomer. It works both ways: **Parent → Teen** rewrites a parent draft in current slang, and **Teen → Parent** turns chaotic teen texts into plain English. The product is personality and shareability: four flavor modes in a dropdown, copy or an anonymized share card, a free tier with a banner ad, and a $1.99 one-time **Bromer Pro** unlock.

This is a mobile-first Next.js PWA. It can be wrapped later with Capacitor for iOS and Android. LLM keys stay on the server.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- `POST /api/rewrite` for generation
- Built-in 2,000-entry smart-match library when no API key is set

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without an API key the app runs in demo mode and still generates mode-accurate rewrites.

```bash
npm run build
npm start
```

## Project structure

```
src/app/page.tsx              Home screen
src/app/api/rewrite/route.ts  Server rewrite endpoint
src/components/BromerApp.tsx  Main UI, copy/share card, paywall
src/components/OutputCard.tsx Result card with the Cringe Meter
src/components/AdBanner.tsx   Free-user banner
src/components/PaywallModal.tsx
src/lib/prompts.ts            System prompts for all four modes
src/lib/cringe.ts             Cringe score parsing and demo bands
src/lib/demo.ts               Offline/demo generator
src/lib/llm.ts                OpenAI-compatible LLM client
src/lib/monetization.ts       Free vs Pro gate
src/lib/modes.ts              Mode metadata and examples
```

## Modes and prompts

The four system prompts live in [`src/lib/prompts.ts`](src/lib/prompts.ts):

A direction toggle at the top of the composer switches **Parent → Teen** and **Teen → Parent**. Mode is a dropdown in both directions. Intensity is baked into the selected mode.

| Mode | Access | Parent → Teen | Teen → Parent |
| --- | --- | --- | --- |
| Full Send | Free, default | Blunt, unapologetic dad-swagger accountability. | Cuts through the excuses and hands the parent the blunt truth. |
| LandIt | Free | Dry, direct, zero-speech authority. | Dry, grounded read. No panic, no fluff. |
| Lowkey | Free | Chill, understated side-eye. | Chill translation with a little dad side-eye. |
| Broiler | Pro, or 1 rewarded pass | Full off-the-rails roast with receipts. | Savage dad commentary on the teen meltdown. |

`POST /api/rewrite` accepts `direction: "parent-to-teen" | "teen-to-parent"`. Extra `spice` fields are ignored.

Pro hides ads. Free users can watch a rewarded-ad preview for **1 Broiler Pass**, which unlocks one Broiler roast and is consumed when that roast lands.

Every rewrite can also export an Instagram-ready **Share Card** PNG. Parent → Teen uses `PARENT SAID` → `BROMER TRANSLATED`. Teen → Parent uses `TEEN SAID` → `PLAIN ENGLISH`. Both keep the meter, mode pill, and a `bromer · bro + boomer` footer.

Every rewrite also returns a meter score: `cringeScore` (0–100) and a short `cringeVerdict`. In Parent → Teen, LandIt usually scores low, Lowkey stays subtle, Full Send sits in the fun middle, and Broiler scores bold/chaotic. In Teen → Parent, the score tracks how chaotic or dramatic the teen text is. Demo mode invents direction-appropriate scores when no API key is set.

## LLM key

Set **one** of these server environment variables. Do not prefix them with `NEXT_PUBLIC_`.

| Variable | Purpose |
| --- | --- |
| `XAI_API_KEY` | Preferred. Calls `https://api.x.ai/v1/chat/completions`. |
| `GROQ_API_KEY` | Used if `XAI_API_KEY` is unset. Calls `https://api.groq.com/openai/v1/chat/completions`. |
| `OPENAI_API_KEY` | Used if `XAI_API_KEY` and `GROQ_API_KEY` are unset. Calls OpenAI chat completions. |
| `LLM_MODEL` | Optional model override. Defaults: `grok-4.7` for xAI, `openai/gpt-oss-120b` for Groq, `gpt-4o-mini` for OpenAI. |
| `XAI_BASE_URL` | Optional xAI base URL override. |
| `OPENAI_BASE_URL` | Optional OpenAI-compatible base URL override. |

If none of those keys is set, `/api/rewrite` uses the server-side library in [`src/data`](src/data) and [`src/lib/smartMatch.ts`](src/lib/smartMatch.ts). If a live model call fails, times out, or returns a weak or echo rewrite, the same library is the fallback. The UI still shows a demo-mode note when no key is set.

## Paywall plug-in

[`src/lib/monetization.ts`](src/lib/monetization.ts) is the only unlock path the UI reads.

Look for `PAYWALL_HOOK`. Replace `purchasePro()` and `restorePurchases()` with:

- RevenueCat on Capacitor
- StoreKit on iOS
- Google Play Billing on Android
- Stripe Checkout on the web

A real store should also verify Pro on the server before spending tokens on Broiler.

## Ads plug-in

[`src/components/AdBanner.tsx`](src/components/AdBanner.tsx) renders only for free users.

Look for `AD_SLOT_HOOK`. Drop in:

- AdMob via `@capacitor-community/admob` after the Capacitor wrap
- AdSense on the hosted web app

Keep a single bottom banner. Hide it when Pro is unlocked.

## Rewarded Broiler pass

Look for `REWARDED_AD_HOOK` in [`src/lib/monetization.ts`](src/lib/monetization.ts). The web MVP plays a 3-second rewarded-ad preview, then grants one Broiler pass. After the Capacitor wrap, replace `showRewardedAd()` with AdMob rewarded video and grant the pass only when the reward callback fires.

## Share card

[`src/lib/share-card.ts`](src/lib/share-card.ts) draws a 1080×1350 PNG on a canvas. The preview modal is required before Share Image or Download PNG. Share cards use anonymized text by default.

## Privacy

Pasted texts and rewrites stay in memory for the current session. They are not written to `localStorage`, `sessionStorage`, or a database, and `/api/rewrite` does not log them. Pro and Broiler-pass flags are the only localStorage values.

[`src/lib/anonymize.ts`](src/lib/anonymize.ts) scrubs handles, phones, emails, titled names, common names, and schools. `/api/rewrite` always runs that scrubber on the original and the rewrite, including demo responses. When an LLM key is set, the model also returns `anonymizedOriginal` and `anonymizedRewrite`, then the local scrubber runs again as a safety net.

## Capacitor later

Keep this Next.js app hosted so `/api/rewrite` can hold the LLM key. Point a Capacitor WebView at the deployed URL, or add a small native shell around the same UI. Do not ship the API key in the native bundle.
