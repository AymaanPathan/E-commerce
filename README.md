# Demo Checkout Backend

A small sample Node.js + Express + MongoDB backend built to demo an
AI performance-analysis tool. `POST /checkout` is intentionally
inefficient — not with fake `setTimeout()` delays, but with real
engineering mistakes an optimizer should be able to detect and fix.

This is a standalone sample project for testing/demo purposes only.

## Endpoints

```
POST /checkout      ⭐ intentionally slow — the main target
POST /payment
GET  /orders?userId=...
GET  /products
GET  /health
```

## What's wrong with `/checkout` (on purpose)

1. **Sequential awaits** — user, each product, each inventory check,
   and the tax calculation all run one after another even though most
   don't depend on each other. Fix: `Promise.all()` the independent
   calls.
2. **N+1 product fetch** — one `getProductById()` call per cart item
   instead of a single `$in` query. Fix: use `getProductsByIds()`
   (already stubbed in `product.service.ts`).
3. **N+1 inventory check** — same pattern against the inventory
   collection. Fix: use `checkInventoryBatch()` (already stubbed in
   `inventory.service.ts`).
4. **No caching** — `getUserById` / `getProductById` hit Mongo on
   every single call even though this data changes rarely. Fix: add a
   Redis (or in-memory) cache in front of them.
5. **Missing compound index** — `GET /orders` filters on `userId` and
   sorts on `createdAt`, but `Order.ts` has no
   `{ userId: 1, createdAt: -1 }` index, so Mongo falls back to a
   collection scan as data grows.
6. **N+1 again in order history** — `getOrdersByUser` hydrates each
   order's line items with one `getProductById()` call per item
   instead of a batched lookup.

Payment and order-save stay sequential on purpose — payment genuinely
needs the final total, and the order genuinely needs a successful
payment. Not everything should be parallelized.

## Project structure

```
src/
├── app.ts                       # express app + route wiring
├── server.ts                    # entrypoint, connects DB + listens
├── config/
│   └── db.ts                    # mongoose connection
├── controllers/
│   ├── checkout.controller.ts   # the slow one
│   ├── payment.controller.ts
│   ├── order.controller.ts
│   └── product.controller.ts
├── services/
│   ├── user.service.ts
│   ├── product.service.ts
│   ├── inventory.service.ts
│   ├── tax.service.ts
│   ├── invoice.service.ts
│   ├── payment.service.ts
│   └── order.service.ts
├── routes/
│   ├── checkout.route.ts
│   ├── payment.route.ts
│   ├── order.route.ts
│   └── product.route.ts
├── models/
│   ├── User.ts
│   ├── Product.ts
│   ├── Inventory.ts
│   ├── Order.ts
│   ├── Invoice.ts
│   └── Payment.ts
└── scripts/
    └── seed.ts                  # populates sample users/products/inventory
```

## Setup

```bash
npm install
cp .env.example .env   # edit MONGO_URI if needed
```

Requires a running MongoDB instance (local or Atlas). Default
`.env.example` points at `mongodb://localhost:27017/E-commerce`.

Seed sample data (users, products, inventory):

```bash
npm run seed
```

This prints user/product ids and a ready-to-use example
`POST /checkout` body.

Run in dev mode (auto-reload):

```bash
npm run dev
```

Or build + run:

```bash
npm run build
npm start
```

Server listens on `http://localhost:4000` by default.

## Trying it out

```bash
# list products
curl http://localhost:4000/products

# checkout (use ids printed by the seed script)
curl -X POST http://localhost:4000/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "<user id>",
    "cart": [
      { "productId": "<product id>", "qty": 2 },
      { "productId": "<product id>", "qty": 1 }
    ]
  }'

# order history
curl "http://localhost:4000/orders?userId=<user id>"

# standalone payment
curl -X POST http://localhost:4000/payment \
  -H "Content-Type: application/json" \
  -d '{ "userId": "<user id>", "amount": 999 }'
```

## Suggested "before / after" demo flow

1. Call `POST /checkout` a few times, capture the latency (traced
   through whatever observability tool you're testing).
2. Feed the trace to your analyzer — it should flag the sequential
   awaits, N+1 product/inventory fetches, missing cache, and missing
   index described above.
3. Apply the fixes:
   - `Promise.all()` the user fetch, `getProductsByIds()`,
     `checkInventoryBatch()`, and `calculateTax()` together.
   - Add a cache in front of `getUserById` / `getProductById`.
   - Add `orderSchema.index({ userId: 1, createdAt: -1 })` in
     `Order.ts`.
4. Re-run `POST /checkout` and compare latency before/after.
