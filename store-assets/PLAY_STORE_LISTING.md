# Drop Slate — Google Play Store Listing & Compliance Kit

Everything below is ready to copy-paste into Google Play Console (`App content` & `Main store listing`).

---

## 1. Main Store Listing

- **App Name (27 / 30 chars):**
  ```text
  Drop Slate: UK TCG & Drops
  ```
  *(Alternative: `Drop Slate — UK TCG Hub` — 23/30 chars)*

- **Short Description (73 / 80 chars):**
  ```text
  The UK's go-to hub for TCG news, UK sealed drops & EN/JP/CN set dates.
  ```

- **Full Description:**
  ```text
  The UK's dedicated go-to hub for trading card news, set release dates, and upcoming UK sealed drops.

  Whether you collect English sets, import Japanese & Chinese boxes, or hunt Pokémon Center UK drops, Drop Slate puts every release date, UK RRP, and breaking TCG announcement in one clean, clutter-free app.

  KEY FEATURES
  • Live UK TCG News Feed: Stay ahead of new set announcements, Pokémon Center UK updates, Japanese & Chinese reveals, and UK hobby news — automatically updated and filtered for UK collectors.
  • Upcoming Timeline & UK Monthly Calendar: Track the next drop with a live countdown hero, filter across English (EN), Japanese (JP), Simplified Chinese (CN-S), and Traditional Chinese (CN-T), and browse a Monday-first UK calendar with colour-coded release dots.
  • Dedicated UK Sealed Drops Tab: Never miss a UK Elite Trainer Box (ETB), Pokémon Center UK exclusive, Booster Bundle, Booster Box, Tin, Collection, or Prerelease — complete with DD/MM/YYYY street dates, box contents, and official UK £ RRP.
  • 4-Region Historical Set Archive: Search past expansions across major eras by English name, native Japanese/Chinese title, or set code (e.g. ME06, SV8.5, 151).
  • Watchlist & Release Alerts: Bookmark upcoming sets and UK drops with on-device release-day reminders — no account or login required.
  • UK & Import Retailer Links: Quickly check UK stock, pre-orders, and Japanese/Chinese import listings across trusted UK stores and marketplaces.
  • Sleek Dark & Light Modes: Collector-grade dark obsidian default with instant Light Mode and System theme support.

  OPTIONAL ONE-TIME PRO SUPPORTER UNLOCK (£2.99 — NO SUBSCRIPTIONS)
  Core UK TCG news, release tracking, and Release Day (09:00) alerts are free forever. A single £2.99 supporter unlock gives you:
  • Ad-Free Forever (guaranteed clean experience even if banner ads are added for free users later)
  • Early Drop Alerts (1 Day Before & 1 Week Before notifications)
  • 1-Tap Export to Samsung / Google Calendar
  • 4 Extra Collector Accent Themes (JP Crimson, Imperial Gold, Emerald Ray, Royal Violet)

  STORE & AFFILIATE DISCLAIMER
  Drop Slate is an independent, unofficial fan-made UK TCG news and release reference app. It is not affiliated with, endorsed, or sponsored by Nintendo, Creatures Inc., GAME FREAK Inc., or The Pokémon Company International. Outbound UK retailer links (such as eBay UK and Amazon UK) may include affiliate tracking that earns a small commission at no extra cost to you. UK RRP figures are indicative distributor guides and may vary by retailer.
  ```

- **App Category:** `Entertainment` *(or `News & Magazines` / `Tools`)*
- **Tags:** `Trading Cards`, `Calendar`, `News`, `Collectors`
- **Website:** `https://classicbeard.github.io/dropslate/`
- **Privacy Policy URL:** `https://classicbeard.github.io/dropslate/privacy.html`

---

## 2. Store Graphics (in `store-assets/`)
- **App Icon (512×512 PNG):** `store-assets/play-store-icon-512.png` *(updates once you pick your favourite bold logo!)*
- **Feature Graphic (1024×500 PNG):** `store-assets/play-store-feature-graphic-1024x500.png` *(updates to match your winning bold logo!)*
- **Phone Screenshots (take 4–6 on Galaxy S26 Ultra):**
  1. Upcoming Tab (Next Drop Hero + Timeline)
  2. Upcoming Tab (Interactive UK Monthly Calendar)
  3. UK Drops Tab (£ RRP & category filters)
  4. UK TCG News Tab (Live UK & Set Reveal stories)
  5. Item Detail Screen (Box Contents + UK Retailers + Alerts)
  6. Archive or Light Mode / Pro Accent Theme view

---

## 3. App Content & Compliance Quick Answers

- **Privacy Policy:** `https://classicbeard.github.io/dropslate/privacy.html`
- **App Access:** *All functionality is available without special access* (no login needed!)
- **Ads:** Select **No** for v1 *(if you add AdMob banners for free users later, flip this to Yes in Play Console before that update)*
- **Content Rating (IARC):**
  - Category: **Reference, News, or Educational**
  - Violence / Sexual Content / Profanity / Controlled Substances / Gambling / User-generated content / Location sharing: **No** to all
  - Digital purchases (in-app purchases): **Yes** (optional £2.99 one-time Pro Supporter unlock)
  - Expected rating: **PEGI 3 / Everyone**
- **Target Audience:** **18 and over** *(or 13+/16+/18+ — avoids Google Play Families Policy extra review overhead)*
- **Data Safety Form:**
  - With RevenueCat + Google Play Billing enabled: declare **Purchase history** (*Collected* for App Functionality, encrypted in transit, not shared with third parties for ads/tracking).
  - No name, email, address, location, contacts, or photos collected.
- **In-App Product (Monetize → Products → In-app products):**
  - **Product ID:** `dropslate_pro_lifetime`
  - **Name:** `Drop Slate Pro Supporter (Lifetime)`
  - **Description:** `One-time unlock: Ad-Free forever, Early Drop Alerts, 1-Tap Calendar Export & 4 Collector Accent Themes.`
  - **Price:** `£2.99` (UK GBP — Google auto-converts for other regions)
