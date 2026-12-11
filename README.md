# SETTLE IT — first working PWA

A mobile-first, installable Progressive Web App prototype for debate creation, one-person/one-vote participation, comments, rewards, and sharing.

## Run locally

Because service workers require localhost or HTTPS, use a local static server:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

You can also open `index.html` directly to test most interactions, but offline/PWA installation requires localhost or HTTPS.

## What's working

- Seeded debate feed and trending view
- Create debates
- Cast one vote per debate per browser profile
- View community percentages
- Add comments
- Local demo wallet, daily check-in, demo rewarded-ad reward
- Share app/debate via Web Share API or clipboard fallback
- Profile stats and premium preview
- PWA manifest and service worker
- Local persistence using browser localStorage

## Important prototype limits

This is a front-end MVP. Data is stored in the browser on one device. There is no shared backend, real account login, cross-device sync, moderation console, payment processing, or real ad network integration yet. Clearing browser data resets the local demo. The one-vote rule is client-side only and is not secure against manipulation.

The "Watch rewarded ad" button is explicitly a demo and grants a small in-app reward without showing an ad. Do not present it as a real ad impression or use it to claim ad revenue.

## Zero-upfront-cost next steps

1. Put this folder in a GitHub repository.
2. Deploy the static files to a free static host with HTTPS (for example, GitHub Pages or Cloudflare Pages; check current free-tier terms).
3. Add a backend such as Firebase Spark or Supabase Free for authentication, database-backed debates, server-enforced vote uniqueness, and moderation.
4. Add reporting, blocking, rate limits, and admin moderation before public growth.
5. Integrate a real rewarded-ad SDK only in supported native app builds and follow the ad network's consent, disclosure, and reward policies. For web, use a provider/product that explicitly supports web rewarded inventory.
6. Add payment processing only after product-market validation, terms/privacy pages, and store policy review.

## Suggested data model

- `users`: id, display_name, avatar, created_at, status
- `debates`: id, creator_id, question, side_a, side_b, category, status, created_at, closes_at
- `votes`: id, debate_id, user_id, side, created_at; unique constraint on (debate_id, user_id)
- `comments`: id, debate_id, user_id, body, created_at, status
- `wallet_ledger`: id, user_id, currency, amount, reason, created_at
- `reports`: id, reporter_id, target_type, target_id, reason, status
- `referrals`: id, inviter_id, invitee_id, qualified_at, reward_status

## Product guardrails

- Keep one free vote per authenticated user per debate.
- Never sell extra votes that change public results.
- Use rewards for cosmetics, creator tools, or additional participation features that do not skew verdicts.
- Keep rewarded ads opt-in and clearly explain the reward before the ad.
- No cash-out or gambling-like mechanics in this MVP.
- Provide reporting, blocking, privacy controls, and clear community rules.
