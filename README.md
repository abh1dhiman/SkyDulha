# Reza Watches

A premium watch storefront and secure admin dashboard focused on a polished luxury aesthetic, validation, and safe ecommerce flows.

## Prerequisites

- Node.js 18 or newer
- npm 9+
- A Supabase project and optional Razorpay account for production integration
- Optional: access to a local or remote PostgreSQL environment if you want to run the SQL migrations directly

## Quick start

1. Install dependencies:
   npm install
2. Copy the environment template:
   cp .env.example .env
3. Update the values in `.env` with your local Supabase and payment credentials.
4. Run the app:
   npm run dev

## Local development

- Frontend: http://localhost:5173
- Admin route: /admin/login
- Admin route: `/admin/login` (requires a configured Supabase project and a `profiles.role = 'admin'` account)

### Optional local demo admin

For local UI development without Supabase only, set the following values in your uncommitted `.env` file and restart Vite:

```text
VITE_ENABLE_DEMO_ADMIN=true
VITE_DEMO_ADMIN_EMAIL=admin@local.test
VITE_DEMO_ADMIN_PASSWORD=choose-a-long-local-password
```

This client-side fallback is enabled exclusively by Vite development mode, has no database access, and is always disabled in a production build. Never use a real password for it.

## Supabase setup

1. Create a new Supabase project.
2. Add your project URL and anon key to the Vite env file.
3. Apply the SQL migrations in `supabase/migrations` using the Supabase SQL editor or CLI.
4. Enable Row-Level Security on every table used by the app.
5. Configure storage policies for product image uploads and restrict accepted mime types.

## SQL and security model

The repository includes a migration under `supabase/migrations/001_initial_schema.sql` covering:
- `profiles`
- `products`
- `orders`
- `order_items`
- `payments`
- `store_settings`
- `audit_logs`

The migration includes:
- `uuid` primary keys
- `check` constraints for allowed payment and fulfilment states
- RLS policies for public product reads and administrative writes
- server-side authorization checks via a trusted `public.is_admin()` function
- money stored as integer minor units (INR paise)
- immutable snapshots for order item values

The follow-up migration `supabase/migrations/002_commerce_operations.sql` adds categories, collections, product media, inventory movements, customer addresses, coupons and redemptions, enquiries, returns, expenses, and homepage sections. Every new table has RLS policies; public access is limited to published content and customer-owned records.

## Implemented routes

The storefront supports `/`, `/shop`, `/category/:slug`, `/collection/:slug`, `/search`, `/product/:slug`, `/cart`, `/checkout`, `/login`, `/account`, `/account/orders`, `/account/addresses`, `/contact`, policy pages, and a catch-all not-found route. Staff routes currently implemented are `/admin`, `/admin/products`, `/admin/products/new`, `/admin/products/:id/edit`, `/admin/orders`, `/admin/coupons`, `/admin/enquiries`, `/admin/analytics`, and `/admin/settings`.

## Payment sandbox setup

If you want to enable Razorpay securely:

1. Create a Razorpay test account and generate test keys.
2. Add the keys to your environment variables.
3. Configure the Edge Function at `supabase/functions/create-razorpay-order/index.ts` to generate orders server-side.
4. Verify the signature on the backend before marking a payment as successful.
5. Process webhook payloads against the raw request body and enforce idempotency.

The storefront intentionally avoids claiming a successful live payment when the secret configuration is absent.

## Admin provisioning

Never create a public registration route for admins. The trusted process should be:

1. Sign up a user in Supabase Auth.
2. Insert the user into `profiles` with a role of `admin` through a trusted SQL/admin workflow, never through the browser.
3. Restrict the user to the protected `/admin` routes using server-side authorization and RLS.

## Testing

Run the local verification commands:

npm test
npm run build
npm run lint

## Production notes

- Keep secrets in environment variables or a secrets manager; never commit them.
- Enforce HTTPS and rotate keys regularly.
- Back up the Supabase project and define an incident response flow.
- Set explicit storage and auth policies before shipping to production.

## Known limitations

- This project does not ship administrator credentials. Staff access is unavailable until Supabase is configured and an administrator is provisioned through a trusted workflow.
- The app is prepared for Supabase and Razorpay integration, but real payment processing requires valid production or sandbox credentials.
- Guest checkout is modeled as a secure, local demo flow; in production, order access should be bound to authenticated customer sessions or a signed, opaque order token.
- Local demo customer, coupon, enquiry, cart, and order state uses browser storage so the interface remains usable without credentials. It is not a substitute for the Supabase transactional checkout function.
- Razorpay, courier tracking, email/SMS notifications, map search, media uploads, and webhook reconciliation require provider credentials and a server-side deployment. The UI keeps these paths unavailable rather than claiming success.
