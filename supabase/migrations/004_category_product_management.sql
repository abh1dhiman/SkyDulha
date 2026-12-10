-- Preserve current text categories while adding a durable product/category relationship.
-- Categories that exist only in products.category are imported before the FK is enforced.
insert into public.categories (slug, title, description, published)
select
  lower(trim(both '-' from regexp_replace(regexp_replace(trim(p.category), '[^a-zA-Z0-9]+', '-', 'g'), '(^-|-$)', '', 'g')))
    || '-' || substr(md5(trim(p.category)), 1, 6),
  trim(p.category),
  '',
  true
from public.products p
where nullif(trim(p.category), '') is not null
  and not exists (
    select 1 from public.categories c where lower(trim(c.title)) = lower(trim(p.category))
  )
on conflict (slug) do nothing;

insert into public.categories (slug, title, description, published)
select 'uncategorized', 'Uncategorized', '', true
where exists (select 1 from public.products where nullif(trim(category), '') is null)
  and not exists (select 1 from public.categories where lower(trim(title)) = 'uncategorized')
on conflict (slug) do nothing;

-- Resolve legacy duplicate/zero positions into a stable, one-based storefront order.
with normalized_positions as (
  select id, row_number() over (order by sort_order, title, id)::integer as position
  from public.categories
)
update public.categories c
set sort_order = normalized_positions.position
from normalized_positions
where normalized_positions.id = c.id
  and c.sort_order is distinct from normalized_positions.position;

alter table public.products
  add column if not exists category_id uuid;

with category_matches as (
  select p.id as product_id, c.id as category_id,
    row_number() over (partition by p.id order by c.created_at asc, c.id asc) as match_rank
  from public.products p
  join public.categories c
    on lower(trim(c.title)) = coalesce(nullif(lower(trim(p.category)), ''), 'uncategorized')
  where p.category_id is null
)
update public.products p
set category_id = matches.category_id
from category_matches matches
where p.id = matches.product_id and matches.match_rank = 1;

update public.products p
set category = c.title
from public.categories c
where c.id = p.category_id and p.category is distinct from c.title;

alter table public.products
  alter column category_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_category_id_fkey'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_category_id_fkey
      foreign key (category_id) references public.categories(id) on delete restrict;
  end if;
end $$;

create index if not exists idx_categories_storefront_order
  on public.categories(sort_order, title);
create index if not exists idx_products_category_id
  on public.products(category_id);

update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
where id = 'product-images';

drop policy if exists "public products read" on public.products;
create policy "public active products read"
  on public.products for select
  using (published = true and archived = false);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create or replace function public.sync_product_category_title()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.title is distinct from old.title then
    update public.products
    set category = new.title
    where category_id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists categories_sync_product_titles on public.categories;
create trigger categories_sync_product_titles
  after update of title on public.categories
  for each row execute function public.sync_product_category_title();

-- PostgREST requires table privileges in addition to RLS policies.
grant usage on schema public to anon, authenticated;
grant select on table public.categories, public.products to anon;
grant select, insert, update, delete on table public.categories, public.products to authenticated;

notify pgrst, 'reload schema';
