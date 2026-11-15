# Ecommerce Audit — 2026-10-18

## Fixed critical issues

- Removed the embedded client-side administrator email and password. The site now requires configured Supabase Auth and checks `profiles.role = 'admin'` before creating an admin UI session.
- Removed the public-header staff shortcut. Staff access remains a subdued footer link and the direct `/admin/login` route; backend RLS remains the protection boundary.
- Corrected the first migration so `profiles` exists before `is_admin()` references it. This prevents a fresh PostgreSQL migration failure.

## Fixed high issues

- Added protected customer, policy, checkout outcome, enquiry, coupon, and administration route coverage with a catch-all not-found page.
- Checkout discount display and local order totals now use the same validated coupon result rather than a client-supplied discount number.
- Added RLS-enabled schema for operational records: addresses, returns, enquiries, coupons, media, inventory, content, and expenses.

## Remaining material risks and required setup

- Browser-storage data remains a local no-credential preview only. It is not a production checkout, customer account, or admin data source.
- Product, order, stock, coupon-redemption, Razorpay webhook, and email notification mutations need Supabase Edge Functions or an equivalent trusted server implementation before launch. Do not rely on browser state for those operations.
- Run both migrations in a Supabase project and provision the first administrator through a trusted SQL/admin workflow. Never update `profiles.role` from the browser.
- Configure Supabase Storage policies before enabling image uploads. Add Razorpay webhook and Resend/SMTP secrets only to server-side secret storage.

## Regression checklist

- Public navigation, product detail, cart quantity, coupon errors, checkout validation, contact submission, and not-found view.
- Unconfigured admin login is disabled; a non-admin Supabase user is signed out and rejected.
- Verify RLS directly in Supabase with separate customer accounts before deployment: addresses, orders, returns, enquiries, payments, and audit logs must not cross account boundaries.
- Test payment webhook idempotency, stock contention, coupon limits, refunds, upload validation, and provider failure paths with deployed server functions.
