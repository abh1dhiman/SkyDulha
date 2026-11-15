create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role from public.profiles where id = auth.uid()) = 'admin', false);
$$;

create policy "profiles self read/update"
  on public.profiles
  for select using (auth.uid() = id);

create policy "profiles admin writes"
  on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sku text not null unique,
  title text not null,
  description text not null default '',
  price_inr integer not null check (price_inr >= 0),
  currency text not null default 'INR',
  images jsonb not null default '[]'::jsonb,
  category text not null default 'Dress',
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "public products read"
  on public.products
  for select using (published = true);

create policy "admin products manage"
  on public.products
  for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  public_reference text not null unique,
  customer_user_id uuid references auth.users(id),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_line1 text not null,
  shipping_line2 text,
  shipping_city text not null,
  shipping_country text not null default 'India',
  shipping_pincode text not null,
  subtotal integer not null check (subtotal >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  total integer not null check (total >= 0),
  currency text not null default 'INR',
  payment_method text not null check (payment_method in ('cod', 'online')),
  payment_status text not null check (payment_status in ('pending_cod', 'awaiting_verification', 'paid', 'failed', 'refunded')),
  fulfilment_status text not null check (fulfilment_status in ('pending', 'packed', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.orders enable row level security;

create policy "customer orders own read"
  on public.orders
  for select using (auth.uid() = customer_user_id or public.is_admin());

create policy "admin manages orders"
  on public.orders
  for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_title text not null,
  product_sku text not null,
  product_price integer not null check (product_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total integer not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

alter table public.order_items enable row level security;

create policy "order items protected"
  on public.order_items
  for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  gateway_name text not null default 'razorpay',
  gateway_reference text,
  amount integer not null check (amount >= 0),
  currency text not null default 'INR',
  status text not null check (status in ('created', 'authorized', 'paid', 'failed', 'refunded')),
  idempotency_key text not null unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.payments enable row level security;

create policy "payment admin access"
  on public.payments
  for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.store_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null,
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.store_settings enable row level security;

create policy "store settings public read"
  on public.store_settings
  for select using (true);

create policy "store settings admin writes"
  on public.store_settings
  for all using (public.is_admin()) with check (public.is_admin());

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.audit_logs enable row level security;

create policy "audit logs admin read"
  on public.audit_logs
  for select using (public.is_admin());

create policy "audit logs admin writes"
  on public.audit_logs
  for insert with check (public.is_admin());

create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_published on public.products(published);
create index if not exists idx_orders_customer on public.orders(customer_user_id);
create index if not exists idx_payments_order on public.payments(order_id);
create index if not exists idx_audit_entity on public.audit_logs(entity_type, entity_id);
