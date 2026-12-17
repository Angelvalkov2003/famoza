-- ════════════════════════════════════════════════════════════════════════════
-- Famoza: THE database schema (single source of truth, PLAN.md section 10).
--
-- There are no incremental migrations. This file DROPS every project object and
-- recreates everything from zero. Run it in Supabase → SQL Editor → Run.
--
-- ⚠ Re-running deletes all catalog data and orders. Customer logins (auth.users)
--   survive; their profiles are rebuilt from the data saved at registration.
-- Then optionally run supabase/seed.sql for the demo catalog.
--
-- Access model:
--   * Visitors (anon / authenticated) READ active catalog rows and every product
--     column EXCEPT price_wholesale. Wholesale prices are read on the server with
--     the service role, only for company accounts.
--   * Customers read and edit their own profile and read their own orders.
--   * All other writes (admin panel, placing orders) go through the server with
--     the service role. Nothing else may write through the public API.
-- ════════════════════════════════════════════════════════════════════════════

-- ───────────────────────── 0. drop everything ─────────────────────────

drop trigger if exists on_auth_user_created on auth.users;

drop table if exists
  public.order_items,
  public.orders,
  public.product_files,
  public.product_images,
  public.products,
  public.brands,
  public.categories,
  public.profiles
  cascade;

drop sequence if exists public.order_number_seq;

drop function if exists public.handle_new_user() cascade;
drop function if exists public.categories_prevent_cycle() cascade;
drop function if exists public.set_updated_at() cascade;
drop function if exists public.is_valid_eik(text) cascade;

-- ───────────────────────── 1. helpers ─────────────────────────

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Bulgarian EIK / BULSTAT checksum (9 or 13 digits). Mirrors lib/eik.ts.
create function public.is_valid_eik(eik text)
returns boolean
language plpgsql
immutable
as $$
declare
  d int[];
  s int;
  c int;
begin
  if eik is null or eik !~ '^[0-9]{9}([0-9]{4})?$' then
    return false;
  end if;
  d := array(select substr(eik, g, 1)::int from generate_series(1, length(eik)) g);

  s := 0;
  for i in 1..8 loop s := s + d[i] * i; end loop;
  c := s % 11;
  if c = 10 then
    s := 0;
    for i in 1..8 loop s := s + d[i] * (i + 2); end loop;
    c := s % 11;
    if c = 10 then c := 0; end if;
  end if;
  if c <> d[9] then
    return false;
  end if;
  if length(eik) = 9 then
    return true;
  end if;

  s := d[9] * 2 + d[10] * 7 + d[11] * 3 + d[12] * 5;
  c := s % 11;
  if c = 10 then
    s := d[9] * 4 + d[10] * 9 + d[11] * 5 + d[12] * 7;
    c := s % 11;
    if c = 10 then c := 0; end if;
  end if;
  return c = d[13];
end;
$$;

-- ───────────────────────── 2. categories (unlimited-depth tree) ─────────────────────────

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
create function public.categories_prevent_cycle()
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

create trigger categories_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

-- ───────────────────────── 3. brands ─────────────────────────

create table public.brands (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(trim(name)) between 1 and 120),
  slug       text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  logo_url   text,
  created_at timestamptz not null default now()
);

-- ───────────────────────── 4. products ─────────────────────────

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

create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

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

-- ───────────────────────── 5. customer profiles ─────────────────────────

create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  account_type    text not null default 'individual' check (account_type in ('individual', 'company')),
  first_name      text not null default '',
  last_name       text not null default '',
  phone           text not null default '',
  address         text,
  company_name    text,
  eik             text,
  vat_number      text,
  mol             text,
  company_address text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- Companies see wholesale prices right after registration (PLAN.md В10), so a valid EIK is mandatory.
  constraint profiles_company_data check (
    account_type = 'individual'
    or (length(trim(coalesce(company_name, ''))) > 0 and public.is_valid_eik(eik))
  )
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Registration data travels in auth.users.raw_user_meta_data (set by the sign-up server action).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (
    id, account_type, first_name, last_name, phone, address,
    company_name, eik, vat_number, mol, company_address
  ) values (
    new.id,
    case when m ->> 'account_type' = 'company' then 'company' else 'individual' end,
    coalesce(m ->> 'first_name', ''),
    coalesce(m ->> 'last_name', ''),
    coalesce(m ->> 'phone', ''),
    nullif(m ->> 'address', ''),
    nullif(m ->> 'company_name', ''),
    nullif(m ->> 'eik', ''),
    nullif(m ->> 'vat_number', ''),
    nullif(m ->> 'mol', ''),
    nullif(m ->> 'company_address', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Rebuild profiles of users that already exist (this file may be re-run).
insert into public.profiles (
  id, account_type, first_name, last_name, phone, address,
  company_name, eik, vat_number, mol, company_address
)
select
  u.id,
  case
    when u.raw_user_meta_data ->> 'account_type' = 'company'
     and length(trim(coalesce(u.raw_user_meta_data ->> 'company_name', ''))) > 0
     and public.is_valid_eik(u.raw_user_meta_data ->> 'eik')
    then 'company' else 'individual'
  end,
  coalesce(u.raw_user_meta_data ->> 'first_name', ''),
  coalesce(u.raw_user_meta_data ->> 'last_name', ''),
  coalesce(u.raw_user_meta_data ->> 'phone', ''),
  nullif(u.raw_user_meta_data ->> 'address', ''),
  nullif(u.raw_user_meta_data ->> 'company_name', ''),
  nullif(u.raw_user_meta_data ->> 'eik', ''),
  nullif(u.raw_user_meta_data ->> 'vat_number', ''),
  nullif(u.raw_user_meta_data ->> 'mol', ''),
  nullif(u.raw_user_meta_data ->> 'company_address', '')
from auth.users u
on conflict (id) do nothing;

-- ───────────────────────── 6. orders ─────────────────────────

create sequence public.order_number_seq;

create table public.orders (
  id               uuid primary key default gen_random_uuid(),
  -- Readable number for phone calls and e-mails, e.g. F-2026-0001.
  number           text not null unique
                   default ('F-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.order_number_seq')::text, 4, '0')),
  user_id          uuid references auth.users (id) on delete set null,   -- null = guest
  customer_type    text not null check (customer_type in ('guest', 'individual', 'company')),
  status           text not null default 'new'
                   check (status in ('new', 'confirmed', 'ready', 'completed', 'cancelled')),
  contact_name     text not null,
  contact_phone    text not null,
  contact_email    text not null,
  company_name     text,
  eik              text,
  delivery_method  text not null check (delivery_method in ('pickup', 'delivery')),
  delivery_address text,
  note             text,
  admin_note       text,
  total_estimate   numeric(12, 2),            -- sum of priced lines, VAT included
  has_on_request   boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint orders_delivery_address check (delivery_method = 'pickup' or length(trim(coalesce(delivery_address, ''))) > 0)
);

create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);

create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

create table public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders (id) on delete cascade,
  product_id    uuid references public.products (id) on delete set null,
  sku_snapshot  text not null,
  name_snapshot text not null,
  unit          text not null,
  qty           integer not null check (qty > 0),
  unit_price    numeric(10, 2),                 -- VAT included; null = price on request
  price_kind    text check (price_kind in ('retail', 'wholesale')),
  line_total    numeric(12, 2),
  sort_order    integer not null default 0
);

create index order_items_order_idx on public.order_items (order_id, sort_order);

-- ───────────────────────── 7. row level security and grants ─────────────────────────

alter table public.categories     enable row level security;
alter table public.brands         enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.product_files  enable row level security;
alter table public.profiles       enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;

-- Start from nothing, then grant exactly what is needed.
revoke all on
  public.categories, public.brands, public.products, public.product_images, public.product_files,
  public.profiles, public.orders, public.order_items
  from anon, authenticated;
revoke all on sequence public.order_number_seq from anon, authenticated;

-- Catalog: read-only. Inactive categories are filtered again in the app (a hidden parent hides its subtree).
grant select on public.categories, public.brands, public.product_images, public.product_files to anon, authenticated;
grant select (
  id, sku, name, slug, description, category_id, brand_id, unit, unit_note,
  dimensions, thickness, color_ral, weight, price_retail, price_on_request,
  min_qty, stock_status, lead_time_text, is_active, sort_order, created_at, updated_at
) on public.products to anon, authenticated;   -- every column except price_wholesale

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

-- Profiles: own row only. The account type is set at registration and changed only by the admin.
grant select on public.profiles to authenticated;
grant update (
  first_name, last_name, phone, address, company_name, eik, vat_number, mol, company_address
) on public.profiles to authenticated;

create policy "profiles: read own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "profiles: update own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Orders: customers read their own, without the internal admin_note.
-- Orders are created by the server (service role).
grant select (
  id, number, user_id, customer_type, status, contact_name, contact_phone, contact_email,
  company_name, eik, delivery_method, delivery_address, note, total_estimate, has_on_request,
  created_at, updated_at
) on public.orders to authenticated;
grant select on public.order_items to authenticated;

create policy "orders: read own" on public.orders
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "order_items: read own" on public.order_items
  for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid())));
