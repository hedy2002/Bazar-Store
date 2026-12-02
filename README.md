# Bazar

A Next.js App Router wholesale storefront with English (`en`), Arabic (`ar`), and Central Kurdish (`ckb`) routes. Arabic and Kurdish pages use right-to-left layout. Products are read from PostgreSQL through Prisma; Supabase Auth verifies retailer and admin requests.

## Free-tier setup

This starter uses Supabase for PostgreSQL, Auth, and product-image storage. Check provider terms and usage limits before launch. The project includes separate store-owner and shop-owner roles, an admin workspace, product management, B2B order placement and tracking, printable invoices, custom item requests, and a PWA shell. It does not include online payment processing or fulfillment.

### 1. Create Supabase services

1. Create a Supabase project on its Free plan.
2. In **Project Settings → Database**, copy the transaction-pooler connection string (port `6543`) to `DATABASE_URL`. Set `DIRECT_URL` to the direct connection or session-pooler connection (port `5432`) for migrations.
3. In **Project Settings → API**, copy the project URL and publishable/anon key to `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. In **Storage**, create a public bucket named `products`. Keep it public-read only; do not add a public upload policy. Set `SUPABASE_SERVICE_ROLE_KEY` on the server so only authorized store owners can upload images.
5. In **Authentication → URL Configuration**, allow `http://localhost:3000/auth/callback` and your deployed site's `/auth/callback` URL. In **Authentication → Sign In / Providers → Email**, enable email/password sign-in. Email sign-in links are also available on the login page for passwordless accounts.

### 2. Run locally in VS Code

1. Install Node.js 22 or newer and open this project folder in VS Code.
2. In the VS Code PowerShell terminal, run `Copy-Item .env.example .env`, then replace the example values with your Supabase project values. Use `.env` for local Prisma commands because Prisma CLI does not load Next.js-only `.env.local` files.
3. In the VS Code terminal, run:

   ```powershell
   npm.cmd install
   npm.cmd run db:deploy
   npm.cmd run dev
   ```

4. Open `http://localhost:3000`. The root redirects to `/en`; `/ar` and `/ckb` show the RTL language versions.
5. In Supabase **Authentication → Users**, add a test user with an email and password (or use an existing password-enabled account). Set `ADMIN_EMAILS="Headi.karim@gmail.com"` in `.env` and in the deployment environment, restart the dev server, and create/use that account to test the store-owner route. The matching email is assigned `STORE_OWNER`; other authenticated emails are `SHOP_OWNER`.
6. Visit `http://localhost:3000/login`, enter the test email and password, and select **Sign in**. Store owners are sent to `/admin`; shop owners are sent to `/en`. Try an incorrect password to confirm the form shows a generic sign-in error. For accounts without a password, use **Email me a sign-in link**.
7. Store owners can access `/admin` to add, edit, deactivate, or delete products, upload images, and manage orders. Shop owners are restricted to catalog browsing, search, B2B ordering, and their own orders.

### Sign-in and user data

- Supabase Auth manages sign-in sessions and password hashing/verification. Passwords are sent to Supabase Auth over HTTPS and are never stored in the application's Prisma tables or returned to the browser as hashes.
- PostgreSQL is the application's database. `npm.cmd run db:deploy` applies the checked-in Prisma migrations, including the existing `User` profile table (`authUserId`, email, name, and retailer city). Supabase separately manages its `auth.users` table and password credentials; no extra password column or custom bcrypt implementation is needed.
- Password sign-in currently uses email addresses. Username login and self-service account registration are not configured. Create or invite accounts through Supabase Auth; existing passwordless accounts can continue to use email links.
- Do not put database credentials, the Supabase service-role key, or passwords in source control. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only.

### Business features

- **Role separation:** The server maps addresses in `ADMIN_EMAILS` to `STORE_OWNER`. Other signed-in users receive the `SHOP_OWNER` role. Permissions are defined separately from role names; admin pages, product APIs, image uploads, order administration, and item-request administration all verify permissions on the server. Client-side visibility is not the security boundary.
- **Product management:** `/admin` supports creating, editing, and deleting products, including prices, costs, stock, localized names/categories/descriptions, multi-image galleries, and flexible JSON mobile-accessory specifications (for example brand, model, connector, color, and compatibility). In the manual form, admins can choose a source language to copy text into empty language fields as they type; all locales remain editable, and copied text is not machine-translated. Products already referenced by an order cannot be deleted; deactivate them instead. Store owners can also import up to 5,000 products per CSV or `.xlsx` file (4 MB upload limit) and export CSV/Excel. Download [`products-import-template.csv`](./public/products-import-template.csv). Required columns are `slug`, `priceCents`, `costPriceCents`, `stock`, `currency`, `imageUrl`, `active`, and each `name_{en,ar,ckb}` and `category_{en,ar,ckb}`. `imageUrls` is an optional JSON array of HTTPS URLs; it is used for gallery order and the first image is the cover. `specifications` is an optional JSON object column; descriptions are optional. Amounts are integer minor units (for example, 1250 = 12.50). Each import requires translations in all three languages. The import is validated before an atomic database update.
- **Product images:** Store owners can add up to 12 images per product from the camera, device gallery, or HTTPS URLs. JPEG, PNG, WebP, HEIC/HEIF, GIF, AVIF, BMP, TIFF, and SVG uploads are validated and resized/compressed to WebP (up to 20 MB source size and 40 megapixels per image). Larger images are compressed in the browser to keep each upload request below Vercel's 4 MB request-body limit; browser support for decoding a source format is required for this step. The first gallery image is the cover; gallery order and images round-trip through the optional `imageUrls` JSON array in imports/exports. The bucket should remain public-read only; never expose or commit `SUPABASE_SERVICE_ROLE_KEY`.
- **B2B orders:** Shop owners can search the catalog, add items to an order, and submit their full name, phone number, delivery address/location, and delivery city. The order stores these details for the admin dashboard and invoice. Successful orders show a Fox Design Instagram link. The server verifies the shop-owner role, contact details, availability, stock, currency, and prices before creating an order.
- **Orders and invoices:** Retailers open `/orders` to track Pending, Processing, Out for Delivery, and Delivered states. Admins update status and see order invoices at `/admin`; invoice pages support printing or saving to PDF from the browser. Order line prices and costs are snapshots, so future catalog changes do not rewrite historical profit.
- **Profit reporting:** Product cost is never included in public catalog, retailer order, or invoice API responses. The admin dashboard calculates gross product profit from the stored order-line snapshots (`selling price - cost price`) times quantity. It groups revenue/profit by currency and excludes delivery/other expenses.
- **Delivery routes:** Retailer city is saved with each order. Supported cities are Sayed Sadiq, Halabja Taza, Darbandikhan, and Sharazoor; the admin dashboard filters orders and item requests by city.
- **Custom item requests:** Signed-in retailers can submit requests from the storefront. Admins can filter and update their review status in `/admin`.
- **Installable PWA:** `/manifest.webmanifest`, 192/512 PNG icons, and `/sw.js` provide install metadata and an offline fallback. Private API responses are never cached. On Android use the browser's Install option; on iOS use Safari's **Add to Home Screen**. Offline mode only provides the fallback page; catalog, sign-in, and order actions require a connection.

The public catalog endpoint supports pagination and search: `GET /api/products?locale=en&limit=24&cursor=...&q=cable`. Sign-in uses Supabase email/password or an optional email link. `POST /api/users/me` saves a shop owner's delivery city. `POST /api/orders` accepts `{ "locale": "en", "items": [{ "productId": "...", "quantity": 1 }] }` and creates a pending order using database prices and costs. Payment processing, inventory reservation/decrement, and fulfillment still need to be added before accepting paid live orders.

### 3. Push to GitHub and deploy on Vercel

1. Create a GitHub repository, then from the VS Code terminal initialize and push this project:

   ```powershell
   git init
   git add .
   git commit -m "Create Bazar storefront"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

2. In Vercel, import the GitHub repository, use the repository root as the **Root Directory**, and select **Next.js**. Set the Production Branch to `main`, the Node.js version to 22.x, the Install Command to `npm ci`, and the Build Command to `npm run build` (which generates Prisma Client before running `next build`). Leave the Output Directory at the Next.js default.
3. Add `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PRODUCT_IMAGES_BUCKET`, and `ADMIN_EMAILS` under the Vercel project's **Settings → Environment Variables** for Production (and Preview if desired). `DIRECT_URL` is only needed on the machine that runs migrations. Never commit `.env` or `.env.local`, expose database credentials, or expose the service-role key to the browser.
4. Deploy. Check the first deployment's build log to confirm `npm run build` completes successfully. Subsequent pushes to `main` trigger production deployments, while other branches create previews. If a push does not start a deployment, open **Deployments** in Vercel and redeploy the latest `main` commit; make sure **Use existing Build Cache** is disabled if the build appears stale. Confirm the deployment is assigned to the Production environment and that the production domain points to it.
5. Before deploying a schema change, run `npm.cmd run db:deploy` locally against the production database after reviewing the committed Prisma migration. In particular, apply the product image gallery migration before deploying this version; it adds `imageUrls` and backfills existing `imageUrl` values. Vercel builds do not run migrations automatically.

## Useful commands

- `npm.cmd run dev` — local development server
- `npm.cmd run build` — generate Prisma Client and build Next.js
- `npm.cmd run lint` — run ESLint with the Next.js configuration
- `npm.cmd run typecheck` — run TypeScript checks
- `npm.cmd run db:migrate -- --name change_name` — create/apply a local migration
- `npm.cmd run db:deploy` — apply committed migrations to the configured database
- `npm.cmd run db:studio` — inspect and edit database records

Keep credentials private, use Supabase Row Level Security for any direct client-side database access, and review free-tier quotas before importing a large catalog or launching publicly.
