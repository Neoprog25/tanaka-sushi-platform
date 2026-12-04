# Tanaka Sushi: Multi-Branch Food Delivery Platform (demo)

A complete online ordering system for a sushi chain with several branches: a customer storefront,
an admin back-office, and a separate panel for kitchen and delivery staff. It also runs as a
Telegram Mini App.

![Home](docs/d-home.png)

## Features

**Customer site**
- Home with banners and promotions, menu by category, cart, checkout, order history, profile
- Branch selection: customers see only products available at their branch; delivery radius set on a map
- Login by phone or with Telegram (Login Widget and Telegram Mini App auto-login)
- Uzbek and Russian, responsive on phone and desktop

**Admin panel**
- Orders by status, products, categories, branches, staff, users, promo codes, banners, promotions and statistics
- Image uploads to AWS S3

**Staff panel**
- Workers process orders for their own branch
- Order notifications through a Telegram bot

**Payments**
- Click and Payme integration

| Menu (desktop) | Mobile | Mobile menu |
|---|---|---|
| ![Menu](docs/d-menu.png) | ![Mobile home](docs/m-home.png) | ![Mobile menu](docs/m-menu.png) |

| Admin: products | Admin: promotions |
|---|---|
| ![Products](docs/a-products.png) | ![Promotions](docs/a-promotions.png) |

## Tech stack

Next.js 14 (App Router) · React · TypeScript · Tailwind CSS · shadcn/ui · PostgreSQL · Prisma ·
NextAuth · AWS S3 · Leaflet maps · Telegram Bot API

## Run locally

```bash
npm install
cp .env.example .env          # fill DATABASE_URL, NEXTAUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, ...
npx prisma migrate deploy
npx tsx prisma/seed.ts        # creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD
npx tsx prisma/seed-menu.ts   # optional: demo menu
npm run dev                   # http://localhost:3000
```

S3, Telegram and payment keys are only needed for the features that use them.

---

Demo project for portfolio purposes. Menu items, prices and promotions are sample data.
