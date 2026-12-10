alter table public.categories
  add column if not exists parent_id uuid references public.categories(id) on delete set null,
  add column if not exists sort_order integer not null default 0;

alter table public.products
  add column if not exists subcategory text not null default '',
  add column if not exists featured boolean not null default false,
  add column if not exists is_new boolean not null default true,
  add column if not exists best_seller boolean not null default false,
  add column if not exists visible boolean not null default true,
  add column if not exists colors jsonb not null default '[]'::jsonb,
  add column if not exists sizes jsonb not null default '[]'::jsonb,
  add column if not exists fabric text not null default '',
  add column if not exists occasion text not null default '';

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public product images" on storage.objects;
create policy "public product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "admin product image uploads" on storage.objects;
create policy "admin product image uploads"
  on storage.objects for all
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());
