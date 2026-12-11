# Drop Slate — UK Pokémon & TCG News, Release Calendar & UK Drops (Android & Web)

A clean, collector-focused mobile & web app built with **React Native + Expo Router (TypeScript)** targeting **Android (Google Play)** and **Web**. Tracks past and upcoming Pokémon TCG card sets across **English (EN)**, **Japanese (JP)**, **Simplified Chinese (CN-S)**, and **Traditional Chinese (CN-T)**, plus **UK sealed product drops** with GBP (`£`) RRP.

## Features
- **Upcoming Releases (Timeline & Interactive Calendar):** Live countdown hero card, region filter chips (`EN`, `JP`, `CN-S`, `CN-T`), UK drops toggle, and a Monday-first UK monthly calendar with colour-coded release dots.
- **UK Drops:** Dedicated UK sealed product feed (ETBs, Pokémon Center UK Exclusives, Booster Bundles, Booster Boxes, Tins, Collections, Decks, Prerelease boxes) with `DD/MM/YYYY` dates and `£` RRP.
- **Set Archive:** Searchable historical library filterable by Region and Era (`Mega Evolution`, `Scarlet & Violet`, `Sword & Shield`, `Sun & Moon`) with set code search.
- **UK & Import Retailer Affiliate Links:** Built-in retailer section on every set & UK product screen (`eBay UK`, `Chaos Cards`, `Magic Madhouse`, `Amazon UK`, `Pokémon Center UK`, plus an optional Featured Shop slot) driven by remote `affiliateConfig` so affiliate tags update live.
- **Live UK TCG News Feed:** Automated RSS/Atom aggregation (`.github/workflows/sync-news.yml` every 6 hours) delivering UK drops, Pokémon Center UK updates, and EN/JP/CN set reveals cleanly inside the app.
- **One-Time Pro Supporter Unlock (£2.99):** Core UK TCG news, release tracking, and Release Day alerts stay free forever. Pro unlocks **Ad-Free Forever**, **Early Drop Alerts** (1 Day & 1 Week before), **1-Tap Phone / Google Calendar Export**, and **4 Collector Accent Themes**. Includes a Preview Sandbox toggle in Settings for testing in Expo Go & Web.
- **Offline-First Remote JSON Sync:** Ships with a bundled snapshot (`data/releases.json`) and fetches updates from any hosted JSON URL with zero Google Play resubmissions.

## Commands

```powershell
npm start          # Start Expo dev server (Expo Go on Android or Web)
npm run web        # Launch directly in browser
npm run typecheck  # TypeScript check
npm run validate-data  # Validate data/releases.json schema & links
npm run test-dates     # Run UK date, countdown & calendar unit tests
npm run export-csv     # Export data/releases.json to Google Sheets CSVs
npm run sync-sheet     # Sync Google Sheets CSVs (local or URL) into data/releases.json
```

## Updating Releases via Google Sheets
1. Run `npm run export-csv` to generate `data/sheet-sets.csv` and `data/sheet-uk-products.csv`.
2. Import those two CSVs into two tabs (`Sets` and `UK Products`) in a Google Sheet.
3. Publish each tab via **File → Share → Publish to web → Comma-separated values (.csv)**.
4. Sync anytime with:
   ```powershell
   node scripts/sync-sheet-to-feed.mjs --sets "<SETS_CSV_URL>" --uk "<UK_CSV_URL>"
   ```
5. Push the updated `data/releases.json` to GitHub (and set `DEFAULT_REMOTE_FEED_URL` in [src/data/feedService.ts](src/data/feedService.ts)).

## Configuring UK Affiliate IDs
Edit `affiliateConfig` at the top of [data/releases.json](data/releases.json) (works live via remote sync!) or [src/data/affiliates.ts](src/data/affiliates.ts):
- `ebayCampaignId`: eBay Partner Network Campaign ID (`campid`)
- `amazonUkTag`: Amazon Associates UK tracking tag (e.g. `dropslate-21`)
- `chaosCardsAffiliatePrefix` / `magicMadhouseAffiliatePrefix`: Optional Awin deep-link prefixes

## Building for Google Play (Android)
Pre-configured with `app.json` and `eas.json` for **EAS Build**:

```powershell
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest submit --platform android
```

Before your Play Store launch, connect Google Play Billing (`dropslate_pro_lifetime`) via RevenueCat in [src/context/ProContext.tsx](src/context/ProContext.tsx).
