<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# 🍔 Quick Bite — Workplace & Bus Food Delivery

Mobile-first food and snacks delivery web app for factory and corporate employees,
featuring **Company Delivery** (to your office gate/canteen) and **Bus Delivery**
(handed over at your bus stop).

- 🔍 Search, category filters & veg-only toggle
- 🏢 / 🚌 Switch between company delivery and bus-stop delivery
- 🛒 Cart with quantity steppers, bill breakup (GST, delivery fee) & promo code
- 🎟️ Try promo code **`QUICK50`** for 50% off
- 📦 Checkout with name, mobile number, time slot & UPI / Cash / Company credit
- 🧾 Order tracking steps + "My Orders" (saved on your device)

## ▶️ Run locally

**Prerequisite:** Node.js 18+

```bash
npm install
npm run dev
```

Then open the URL shown in your terminal (default: http://localhost:3000).

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build
```

## 🌐 Live on GitHub Pages

This repo is **public**, and a GitHub Actions workflow
([`.github/workflows/pages.yml`](.github/workflows/pages.yml)) deploys the app to
GitHub Pages whenever `main` is updated. Once the workflow has run successfully, the
app is open for everyone at:

**https://sohail8675.github.io/Quick-bite/**

> Note: opening the GitHub *repository/code* page just shows the source files — use the
> link above to see the running app.

## 📁 Project structure

```
index.html          # Vite entry point -> /src/main.tsx
src/
  main.tsx          # React root
  App.tsx           # Whole app: menu, cart, checkout, orders
  index.css         # Tailwind v4 styles
  data/menu.ts      # Menu items, companies, bus stops, time slots
vite.config.ts      # Vite + React + Tailwind config
capacitor.config.ts # Android (Capacitor) config — webDir: dist
```

## ⚠️ Why wasn't the project showing earlier?

The original upload only contained config files — the actual app source (`src/`)
was missing, and `index.html` pointed to a built file (`/assets/index-….js`) that
was never uploaded. Both are fixed now: the full `src/` app is in the repo and
`index.html` loads `/src/main.tsx` like a normal Vite project.
