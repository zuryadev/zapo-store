# Zapo Store

A full-stack storefront and back office for selling project-ready robotics kits. Built with Next.js App Router, TypeScript and Node's built-in SQLite (`node:sqlite`). No cart: one kit, one quantity, one checkout.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3100. Port 3100 is used to avoid clashing with other local projects.

### Accounts

- **Browsing:** open the site directly. No sign-in is needed until checkout.
- **Shoppers:** sign in or choose **Create account** at checkout. Accounts use email + password.
- **Admin:** open `/admin/login`. On first run the app generates a random admin password and writes it to `data/admin-access.txt` (and prints it in the server console). Set `ADMIN_ID` and `ADMIN_PASSWORD` in `.env.local` before the first run if you want to choose them yourself. See `.env.example`.

## Payments

Without keys, checkout runs in clearly labelled **demo payment mode**: no money moves, and an order is recorded as `demo_paid` so the admin workflow can be tested end to end.

To accept real payments, add Razorpay keys to `.env.local`:

```bash
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
```

Restart the server. Checkout then opens Razorpay Checkout and the server verifies the payment signature before marking the order paid. Use test keys while validating.

## What is included

- **Storefront (public):** big Zapo Store welcome, featured kit, compact kit cards with a details pop-up, Products, About and Contact. Checkout, Profile and order confirmation require a shopper account.
- **Profile:** editable name, username, alternative number and Kerala address; email and phone are fixed; logout.
- **Admin:** separate login, orders with date filter, sales report, billing, payment details, per-order status, and a printable dispatch sheet for any selected date with name, phone, address and items.
- **Shipping:** Kerala PIN codes only (`67xxxx`, `68xxxx`, `69xxxx`).

## Changing the catalogue

The five kits are demonstration records in `lib/catalog.ts`, seeded into SQLite on first run. Product diagrams are authored SVGs in `components/ProductArt.tsx`. Replace both with verified products and photos after review. Prices and kit contents are illustrative until then.

## Data

`data/zapo.db` holds users, sessions, products, orders, contacts and admin credentials. The `data/` directory is gitignored; back it up in production. Deploy to a host with a persistent filesystem and a Node runtime that supports `node:sqlite` (Node 22.5+; Node 24+ recommended).

## Production

```bash
npm install
npm run build
npm start
```

Set `ADMIN_ID`, `ADMIN_PASSWORD`, `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in the deployment environment.
