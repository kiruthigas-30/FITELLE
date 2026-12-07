# FITELLE

Women's formalwear website built from the FITELLE Figma design, with a Next.js frontend and an Express.js + MongoDB backend.

```
fitelle/
├── client/          Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
├── server/          Express.js API, Mongoose models, JWT auth in an httpOnly cookie
├── .env.example     Reference of every setting (no real secrets)
└── README.md
```

## What is included

- Home, Shop, Product Details, Custom Fit (Smart Fit Profile), Measurement Guide, Shopping Bag, Checkout, About Us
- Sign In / Register, My Account (dashboard, orders, order tracking, saved addresses, fit feedback, wishlist)
- Footer pages (Contact, FAQ, Shipping and Returns, Privacy Policy, Terms and Conditions) with labelled placeholder content
- Backend API: auth, fit profiles (save, edit, reuse, delete), addresses, wishlist, orders (prices recomputed on the server), feedback, products, contact
- Validation on both sides, centralised error handling, CORS with credentials

## Important notes

- **Placeholders are intentional.** Where the Figma file did not provide an image, price, color, or text, the site shows a labelled `PLACEHOLDER` block or a clearly marked placeholder value. Replace them with confirmed content before launch.
- **Measurements are entered and confirmed by the customer.** The site does not scan or measure the body automatically.
- **Future features are not implemented:** the AI Fit Assistant and Personalized Outfit Recommendations.
- **Payment is a UI preview only.** No payment gateway is connected. Orders are saved with the chosen address and bag contents.
- **Fit limits are placeholders.** The numeric ranges for measurements in `client/lib/fit/fitRules.ts` and `server/src/lib/fitRules.js` must be confirmed. Keep those two files identical.
- **Product data is in two places:** `client/lib/data/products.ts` (used for the static pages) and `server/src/data/products.js` (the database seed; order prices come from here). Keep them in sync.

## Requirements

| Tool | Version | Notes |
|---|---|---|
| Node.js | 18.17 or newer (20 LTS recommended) | Includes npm |
| MongoDB | 6.0 or newer | Use a local install or MongoDB Atlas (free tier) |
| Git | optional | Only needed if you clone the project |

## Setup on Windows (step by step)

Open **PowerShell** (press Start, type `powershell`, press Enter). Run every command below from inside the `fitelle` folder unless stated otherwise.

### 1. Install Node.js

1. Download the **LTS** installer from https://nodejs.org.
2. Run it and keep the default options.
3. Close PowerShell, open it again, and check:

```powershell
node -v
npm -v
```

### 2. Set up MongoDB (choose one)

**Option A: MongoDB Atlas (cloud, easiest)**
1. Create a free account at https://www.mongodb.com/cloud/atlas.
2. Create a free cluster, then a database user (username and password).
3. Under *Network Access*, add your IP address (or `0.0.0.0/0` for development only).
4. Under *Connect → Drivers*, copy the connection string. It looks like:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/fitelle`

**Option B: MongoDB Community Server (local)**
1. Download the Windows MSI from https://www.mongodb.com/try/download/community.
2. Run the installer and choose *Install MongoDB as a Service*.
3. The default connection string is `mongodb://127.0.0.1:27017/fitelle`.

### 3. Configure the backend

```powershell
cd server
copy .env.example .env
notepad .env
```

In `.env`, set:
- `MONGODB_URI`: your connection string from step 2
- `JWT_SECRET`: a long random text of at least 32 characters (for example, 64 letters and digits)

Then install and start the API:

```powershell
npm install
npm run seed
npm run dev
```

You should see `MongoDB connected` and `FITELLE API running on http://localhost:5000`. Leave this window open. Check it in a browser at http://localhost:5000/api/health.

### 4. Configure the frontend

Open a **second** PowerShell window:

```powershell
cd fitelle\client
copy .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Stop the servers

Press `Ctrl + C` in each PowerShell window.

## Running in Google Antigravity

1. Open Google Antigravity and choose **File → Open Folder**, then select the `fitelle` folder.
2. Open the integrated terminal (**Terminal → New Terminal**). It opens in the project folder. If it opens in Windows PowerShell, use the same commands as above.
3. Complete the **Setup on Windows** steps 1 and 2 (Node.js and MongoDB) once on your computer.
4. In the terminal, run the backend:
   ```powershell
   cd server
   copy .env.example .env
   ```
   Edit `server/.env` in the editor pane (set `MONGODB_URI` and `JWT_SECRET`), then:
   ```powershell
   npm install
   npm run seed
   npm run dev
   ```
5. Open a second terminal (**Terminal → Split Terminal**) and run the frontend:
   ```powershell
   cd client
   copy .env.example .env.local
   npm install
   npm run dev
   ```
6. Open http://localhost:3000. Antigravity's browser preview can also be used.
7. Ask the Antigravity agent to explain any error message shown in the terminal; include the full text.

## Environment variables

Full reference: `.env.example`.

**server/.env**

| Name | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | API port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/fitelle` | Database connection |
| `JWT_SECRET` | 32+ random characters | Signs login tokens. Never share it. |
| `CLIENT_ORIGIN` | `http://localhost:3000` | Allowed frontend address (CORS) |
| `NODE_ENV` | `development` | Set to `production` on a live server |

**client/.env.local**

| Name | Example | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Where the frontend finds the API |

## Scripts

| Location | Command | Action |
|---|---|---|
| `server` | `npm run dev` | Start the API with auto-restart |
| `server` | `npm start` | Start the API |
| `server` | `npm run seed` | Load or update the product list in MongoDB |
| `client` | `npm run dev` | Start the website in development mode |
| `client` | `npm run build` | Build for production |
| `client` | `npm start` | Run the production build |

## API overview

All endpoints are under `/api`. Errors return `{ "message": "...", "errors": [{ "field": "...", "message": "..." }] }`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/auth/register` | no | Create an account |
| POST | `/auth/login` | no | Sign in (sets the login cookie) |
| POST | `/auth/logout` | no | Sign out |
| GET | `/auth/me` | yes | Current user |
| GET/POST | `/fit-profiles` | yes | List or create Fit Profiles |
| PUT/DELETE | `/fit-profiles/:id` | yes | Update or delete a Fit Profile |
| GET/POST | `/addresses` | yes | List or add addresses |
| PUT/DELETE | `/addresses/:id` | yes | Update or delete an address |
| GET/POST | `/wishlist` | yes | Read the wishlist or add a product (`{ slug }`) |
| DELETE | `/wishlist/:slug` | yes | Remove a product |
| GET/POST | `/orders` | yes | List orders or place one |
| GET | `/orders/:id` | yes | Order details and tracking status |
| POST | `/feedback` | yes | Submit fit feedback for an order |
| GET | `/products` | no | Product list |
| GET | `/products/:slug` | no | One product |
| POST | `/contact` | no | Contact form message |

## Troubleshooting

- **`MongooseServerSelectionError`**: MongoDB is not running, or `MONGODB_URI` is wrong. For Atlas, check the password and that your IP is allowed.
- **`Missing MONGODB_URI` or `Missing JWT_SECRET`**: `server/.env` does not exist or is empty. Run `copy .env.example .env` inside `server`.
- **Sign-in works but the account pages say you are signed out**: make sure the frontend runs on `http://localhost:3000` and the API on `http://localhost:5000`, and that `CLIENT_ORIGIN` matches.
- **`EADDRINUSE`**: another program uses the port. Change `PORT` in `server/.env` and `NEXT_PUBLIC_API_URL` in `client/.env.local`, then restart both.
- **Fonts do not load during `npm run build`**: the build downloads Playfair Display and Poppins from Google Fonts. It needs internet access.
- **`npm run seed` shows a price as "Price unavailable"**: that is intentional for the Charcoal Tailored Blazer, whose price is not confirmed in the Figma file.

## Before going live

- Replace every placeholder (images, footer page copy, support email, social links, fit limits).
- Connect a payment gateway and an email service for contact messages and order confirmations.
- Set `NODE_ENV=production`, use HTTPS, and generate a new `JWT_SECRET`.
- Add rate limiting on the login and register routes.
