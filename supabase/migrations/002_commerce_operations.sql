create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null,
  description text not null default '', image_url text, published boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null,
  description text not null default '', published boolean not null default false, sort_order integer not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table public.products add column if not exists cost_inr integer check (cost_inr is null or cost_inr >= 0);
alter table public.products add column if not exists sale_price_inr integer check (sale_price_inr is null or sale_price_inr >= 0);
alter table public.products add column if not exists low_stock_threshold integer not null default 3 check (low_stock_threshold >= 0);
alter table public.products add column if not exists archived boolean not null default false;
alter table public.products add column if not exists details jsonb not null default '{}'::jsonb;

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null, alt_text text not null default '', sort_order integer not null default 0, is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id),
  quantity_delta integer not null check (quantity_delta <> 0), reason text not null, actor_id uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Address', line1 text not null, line2 text, locality text, city text not null, state text not null,
  postal_code text not null, country text not null default 'India', landmark text, latitude numeric, longitude numeric,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(), code text unique not null, discount_type text not null check (discount_type in ('percentage','fixed','free_shipping')),
  value integer not null check (value >= 0), starts_at timestamptz, ends_at timestamptz, usage_limit integer check (usage_limit is null or usage_limit >= 0),
  per_customer_limit integer check (per_customer_limit is null or per_customer_limit >= 0), minimum_cart_inr integer not null default 0 check (minimum_cart_inr >= 0),
  maximum_discount_inr integer check (maximum_discount_inr is null or maximum_discount_inr >= 0), active boolean not null default true,
  created_at timestamptz not null default now(), check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(), coupon_id uuid not null references public.coupons(id), order_id uuid not null references public.orders(id),
  customer_user_id uuid references auth.users(id), discount_inr integer not null check (discount_inr >= 0), created_at timestamptz not null default now(), unique(coupon_id, order_id)
);
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(), customer_user_id uuid references auth.users(id), name text not null, email text not null,
  phone text, product_id uuid references public.products(id) on delete set null, message text not null, consent boolean not null default false,
  status text not null default 'new' check (status in ('new','open','awaiting_response','resolved','spam')), assigned_to uuid references auth.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.returns (
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id), order_item_id uuid references public.order_items(id),
  customer_user_id uuid references auth.users(id), reason text not null, description text not null default '', status text not null default 'requested'
  check (status in ('requested','approved','rejected','pickup_pending','received','inspected','refunded','closed')),
  refund_reference text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(), category text not null, amount_inr integer not null check (amount_inr >= 0), description text not null default '',
  occurred_on date not null default current_date, created_by uuid references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.homepage_sections (
  id uuid primary key default gen_random_uuid(), section_key text unique not null, content jsonb not null default '{}'::jsonb, visible boolean not null default true,
  sort_order integer not null default 0, updated_by uuid references auth.users(id), updated_at timestamptz not null default now()
);

do $$ declare table_name text; begin
  foreach table_name in array array['categories','collections','product_images','inventory_movements','addresses','coupons','coupon_redemptions','enquiries','returns','expenses','homepage_sections'] loop
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end $$;
create policy "published categories public read" on public.categories for select using (published = true or public.is_admin());
create policy "admin categories manage" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "published collections public read" on public.collections for select using (published = true or public.is_admin());
create policy "admin collections manage" on public.collections for all using (public.is_admin()) with check (public.is_admin());
create policy "public published product images" on public.product_images for select using (exists (select 1 from public.products p where p.id = product_id and p.published = true and p.archived = false) or public.is_admin());
create policy "admin product images manage" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy "admin inventory manage" on public.inventory_movements for all using (public.is_admin()) with check (public.is_admin());
create policy "customer addresses own" on public.addresses for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "admin coupons manage" on public.coupons for all using (public.is_admin()) with check (public.is_admin());
create policy "customer coupon redemption own" on public.coupon_redemptions for select using (auth.uid() = customer_user_id or public.is_admin());
create policy "customer create enquiries" on public.enquiries for insert with check (customer_user_id is null or customer_user_id = auth.uid());
create policy "admin enquiries manage" on public.enquiries for all using (public.is_admin()) with check (public.is_admin());
create policy "customer returns own" on public.returns for select using (customer_user_id = auth.uid() or public.is_admin());
create policy "customer request returns" on public.returns for insert with check (customer_user_id = auth.uid());
create policy "admin returns manage" on public.returns for all using (public.is_admin()) with check (public.is_admin());
create policy "admin expenses manage" on public.expenses for all using (public.is_admin()) with check (public.is_admin());
create policy "homepage public read" on public.homepage_sections for select using (visible = true or public.is_admin());
create policy "admin homepage manage" on public.homepage_sections for all using (public.is_admin()) with check (public.is_admin());

create index if not exists idx_addresses_user on public.addresses(user_id);
create index if not exists idx_enquiries_status_created on public.enquiries(status, created_at desc);
create index if not exists idx_returns_status_created on public.returns(status, created_at desc);
create index if not exists idx_inventory_product_created on public.inventory_movements(product_id, created_at desc);
