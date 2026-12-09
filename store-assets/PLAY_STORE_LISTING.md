# DropSlate — Google Play Store Listing & Compliance Kit

Everything below is ready to copy-paste into Google Play Console (`App content` & `Main store listing`).

---

## 1. Main Store Listing

- **App Name (25 / 30 chars):**
  ```text
  DropSlate: TCG & UK Drops
  ```

- **Short Description (69 / 80 chars):**
  ```text
  Track EN, JP & CN TCG set release dates and upcoming UK sealed drops.
  ```

- **Full Description:**
  ```text
  Never miss another trading card set launch or UK sealed drop.

  DropSlate is a clean, clutter-free release calendar built for collectors tracking past and upcoming trading card expansions across English (EN), Japanese (JP), Simplified Chinese (CN-S), and Traditional Chinese (CN-T) — plus a dedicated UK sealed product schedule with GBP (£) RRP.

  KEY FEATURES
  • Upcoming Timeline & UK Monthly Calendar: See the next release with a live countdown hero, filter by region (EN, JP, CN-S, CN-T), and browse a Monday-first UK monthly calendar with colour-coded release dots.
  • Dedicated UK Drops Tab: Track upcoming UK Elite Trainer Boxes (ETBs), Pokémon Center UK exclusives, Booster Bundles, Booster Boxes, Tins, Collections, and Prerelease kits with DD/MM/YYYY street dates, box contents, and official UK £ RRP.
  • 4-Region Historical Set Archive: Search past sets across major eras by English name, native Japanese/Chinese title, or set code (e.g. ME06, SV8.5, 151).
  • Watchlist & Release Alerts: Bookmark upcoming sets and UK drops with on-device release-day reminders — no account or login required.
  • UK & Import Retailer Links: Quickly check UK stock, pre-orders, and Japanese/Chinese import listings across trusted UK stores and marketplaces.
  • Sleek Dark & Light Themes: Collector-grade dark obsidian default with instant Light Mode and System theme support.

  OPTIONAL ONE-TIME PRO UNLOCK (£1.99 — NO SUBSCRIPTIONS)
  Core release tracking and Release Day (09:00) alerts are free forever. A single one-time Pro unlock adds:
  • Early Drop Alerts (1 Day Before & 1 Week Before notifications)
  • 1-Tap Export to Samsung / Google Calendar
  • 4 Extra Collector Accent Themes (JP Crimson, Imperial Gold, Emerald Ray, Royal Violet)

  STORE & AFFILIATE DISCLAIMER
  DropSlate is an independent, unofficial fan-made reference app. It is not affiliated with, endorsed, or sponsored by Nintendo, Creatures Inc., GAME FREAK Inc., or The Pokémon Company International. Outbound UK retailer links (such as eBay UK and Amazon UK) may include affiliate tracking that earns a small commission at no extra cost to you. UK RRP figures are indicative distributor guides and may vary by retailer.
  ```

- **App Category:** `Entertainment` *(or `Tools`)*
- **Tags:** `Calendar`, `Trading Cards`, `Collectors`
- **Website:** `https://classicbeard.github.io/dropslate/`
- **Privacy Policy URL:** `https://classicbeard.github.io/dropslate/privacy.html`

---

## 2. Store Graphics (Ready in `store-assets/`)
- **App Icon (512×512 PNG):** `store-assets/play-store-icon-512.png`
- **Feature Graphic (1024×500 PNG):** `store-assets/play-store-feature-graphic-1024x500.png`
- **Phone Screenshots (take 4–6 on Galaxy S26 Ultra):**
  1. Upcoming Tab (Next Drop Hero + Timeline in Dark Mode)
  2. Upcoming Tab (Interactive Monthly Calendar view)
  3. UK Drops Tab (showing £ RRP & category filters)
  4. Item Detail Screen (showing Box Contents + UK Retailers + Alerts)
  5. Past Sets Archive Tab (filtering EN / JP / CN-S / CN-T)
  6. Light Mode or Settings / Pro Accent Theme view

---

## 3. App Content & Compliance Quick Answers

- **Privacy Policy:** `https://classicbeard.github.io/dropslate/privacy.html`
- **App Access:** *All functionality is available without special access* (no login needed!)
- **Ads:** Select **No, my app does not contain ads** *(affiliate outbound links are not in-app ad SDKs)*
- **Content Rating (IARC):**
  - Category: **Reference, News, or Educational** (or **Utility / Productivity**)
  - Violence / Sexual Content / Profanity / Controlled Substances / Gambling / User-generated content / Location sharing: **No** to all
  - Digital purchases (in-app purchases): **Yes** (optional £1.99 one-time Pro unlock)
  - Expected rating: **PEGI 3 / Everyone**
- **Target Audience:** **18 and over** (or **13+ / 16+ / 18+**) — avoids Google Play Families Policy extra review overhead!
- **Data Safety Form:**
  - Does your app collect or share any of the required user data types?
    - With RevenueCat + Google Play Billing enabled: select **Yes**, declare **Purchase history** (*Collected* for App Functionality, encrypted in transit, not shared with third parties for ads/tracking).
    - No name, email, address, location, contacts, or photos collected.
- **In-App Product (Monetize → Products → In-app products):**
  - **Product ID:** `dropslate_pro_lifetime`
  - **Name:** `DropSlate Pro (Lifetime)`
  - **Description:** `One-time unlock for Early Drop Alerts, 1-Tap Calendar Export, and 4 Collector Accent Themes.`
  - **Price:** `£1.99` (UK GBP — Google auto-converts for other regions)
