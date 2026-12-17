-- Famoza catalog schema (PLAN.md sections 9.1 and 10).
-- Run once in Supabase: Dashboard → SQL Editor → paste → Run.
--
-- Access model:
--   * anon / authenticated may READ active catalog rows (RLS) and every product column
--     EXCEPT price_wholesale (column privileges). Wholesale prices are read on the server
--     with the service role, only for company accounts.
--   * Nobody writes through the public API. The admin panel writes with the service role.


-- ───────────────────────── categories (unlimited-depth tree) ─────────────────────────

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid references public.categories (id) on delete restrict,
  name        text not null check (length(trim(name)) between 1 and 120),
  slug        text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_url   text,
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint categories_parent_slug_key unique nulls not distinct (parent_id, slug),
  constraint categories_not_own_parent check (parent_id is distinct from id)
);

create index categories_parent_idx on public.categories (parent_id, sort_order);

-- A category may not be moved under itself or one of its descendants.
create or replace function public.categories_prevent_cycle()
returns trigger
language plpgsql
as $$
begin
  if new.parent_id is null then
    return new;
  end if;
  if exists (
    with recursive ancestors as (
      select id, parent_id from public.categories where id = new.parent_id
      union all
      select c.id, c.parent_id
      from public.categories c
      join ancestors a on c.id = a.parent_id
    )
    select 1 from ancestors where id = new.id
  ) then
    raise exception 'category_cycle' using hint = 'Категория не може да е подкатегория на себе си или на своя подкатегория.';
  end if;
  return new;
end;
$$;

create trigger categories_prevent_cycle
  before insert or update of parent_id on public.categories
  for each row execute function public.categories_prevent_cycle();

-- ───────────────────────── brands ─────────────────────────

create table public.brands (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(trim(name)) between 1 and 120),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  logo_url   text,
  created_at timestamptz not null default now()
);

-- ───────────────────────── products ─────────────────────────

create table public.products (
  id               uuid primary key default gen_random_uuid(),
  sku              text not null unique check (length(trim(sku)) between 1 and 60),
  name             text not null check (length(trim(name)) between 1 and 200),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description      text,
  category_id      uuid not null references public.categories (id) on delete restrict,
  brand_id         uuid references public.brands (id) on delete set null,
  unit             text not null check (unit in ('pc', 'm2', 'm', 'roll', 'sheet', 'pack', 'kg')),
  unit_note        text,
  dimensions       text,
  thickness        text,
  color_ral        text,
  weight           text,
  price_retail     numeric(10, 2) check (price_retail >= 0),      -- EUR, VAT included
  price_wholesale  numeric(10, 2) check (price_wholesale >= 0),   -- EUR, VAT included, companies only
  price_on_request boolean not null default false,
  min_qty          integer not null default 1 check (min_qty >= 1),
  stock_status     text not null default 'in_stock'
                   check (stock_status in ('in_stock', 'on_order', 'out_of_stock')),
  lead_time_text   text,
  is_active        boolean not null default true,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint products_price_present check (price_on_request or price_retail is not null)
);

create index products_category_idx on public.products (category_id) where is_active;
create index products_brand_idx on public.products (brand_id);

create table public.product_images (
  id                   uuid primary key default gen_random_uuid(),
  product_id           uuid not null references public.products (id) on delete cascade,
  cloudinary_public_id text,
  url                  text not null,
  alt                  text not null default '',
  sort_order           integer not null default 0,
  created_at           timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id, sort_order);

create table public.product_files (
  id                   uuid primary key default gen_random_uuid(),
  product_id           uuid not null references public.products (id) on delete cascade,
  title                text not null,
  cloudinary_public_id text,
  url                  text not null,
  sort_order           integer not null default 0,
  created_at           timestamptz not null default now()
);

create index product_files_product_idx on public.product_files (product_id, sort_order);

-- ───────────────────────── updated_at ─────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- ───────────────────────── row level security ─────────────────────────

alter table public.categories     enable row level security;
alter table public.brands         enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.product_files  enable row level security;

-- Inactive categories are filtered again in the app: a hidden parent hides its subtree.
create policy "categories: read active" on public.categories
  for select to anon, authenticated using (is_active);

create policy "brands: read all" on public.brands
  for select to anon, authenticated using (true);

create policy "products: read active" on public.products
  for select to anon, authenticated using (is_active);

create policy "product_images: read for active products" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

create policy "product_files: read for active products" on public.product_files
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.is_active));

-- Hide price_wholesale from the public API: grant every column except it.
revoke all on public.products from anon, authenticated;
grant select (
  id, sku, name, slug, description, category_id, brand_id, unit, unit_note,
  dimensions, thickness, color_ral, weight, price_retail, price_on_request,
  min_qty, stock_status, lead_time_text, is_active, sort_order, created_at, updated_at
) on public.products to anon, authenticated;

revoke insert, update, delete on public.categories, public.brands, public.product_images, public.product_files
  from anon, authenticated;
