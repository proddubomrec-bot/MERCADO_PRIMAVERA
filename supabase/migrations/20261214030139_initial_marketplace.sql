create extension if not exists pgcrypto;

create type public.marketplace_role as enum ('customer', 'merchant', 'administrator');
create type public.store_status as enum ('draft', 'pending', 'active', 'suspended');
create type public.order_status as enum ('pending', 'confirmed', 'preparing', 'ready', 'in_delivery', 'delivered', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role public.marketplace_role not null default 'customer',
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.merchant_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  business_name text not null check (length(btrim(business_name)) between 2 and 120),
  tax_id text not null check (length(btrim(tax_id)) between 8 and 32),
  contact_phone text not null check (length(btrim(contact_phone)) between 8 and 32),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  name text not null check (length(btrim(name)) between 2 and 120),
  slug text not null unique,
  description text,
  category text not null,
  address text,
  neighborhood text,
  phone text,
  cover_image_url text,
  delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0),
  status public.store_status not null default 'pending',
  is_open boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.store_members (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'manager' check (role in ('owner', 'manager', 'staff')),
  created_at timestamptz not null default now(),
  unique(store_id, user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text,
  sort_order integer not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  category_id uuid references public.categories(id),
  name text not null check (length(btrim(name)) between 1 and 160),
  description text,
  price_cents integer not null check (price_cents between 0 and 2147483647),
  compare_at_cents integer check (compare_at_cents is null or compare_at_cents between 0 and 2147483647),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  unit text not null default 'un.',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  title text not null,
  description text,
  discount_percent integer check (discount_percent between 1 and 100),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null default 'Casa',
  street text not null,
  number text,
  complement text,
  neighborhood text not null,
  city text not null,
  state text not null,
  postal_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  store_id uuid references public.stores(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  unique(cart_id, product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  store_id uuid not null references public.stores(id),
  address_id uuid references public.addresses(id),
  status public.order_status not null default 'pending',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  notes text check (notes is null or length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity between 1 and 99),
  line_total_cents integer not null check (line_total_cents >= 0)
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  changed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.store_subscriptions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null unique references public.stores(id) on delete cascade,
  plan text not null default 'free',
  status text not null default 'active' check (status in ('active', 'past_due', 'cancelled')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create index stores_status_active_idx on public.stores(status, is_open);
create index stores_owner_idx on public.stores(owner_id);
create index store_members_user_store_idx on public.store_members(user_id, store_id);
create index products_store_active_idx on public.products(store_id, is_active);
create index product_images_product_idx on public.product_images(product_id, sort_order);
create index cart_items_cart_idx on public.cart_items(cart_id);
create index orders_customer_created_idx on public.orders(customer_id, created_at desc);
create index orders_store_created_idx on public.orders(store_id, created_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index order_status_history_order_idx on public.order_status_history(order_id, created_at);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_administrator()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'administrator'
  );
$$;

create or replace function public.is_store_operator(p_store_id uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.store_members sm
    where sm.store_id = p_store_id
      and sm.user_id = (select auth.uid())
      and sm.role in ('owner', 'manager')
  );
$$;

create or replace function public.get_my_stores()
returns table (
  id uuid,
  name text,
  slug text,
  status public.store_status,
  is_open boolean,
  delivery_fee_cents integer,
  created_at timestamptz
)
language sql
security definer
stable
set search_path = ''
as $$
  select s.id, s.name, s.slug, s.status, s.is_open, s.delivery_fee_cents, s.created_at
  from public.stores s
  where s.owner_id = (select auth.uid())
  order by s.created_at desc;
$$;

create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
    and not (
      current_user in ('postgres', 'supabase_admin', 'service_role')
      or (
        new.id is distinct from (select auth.uid())
        and public.is_administrator()
      )
    ) then
    raise exception 'Profile roles can only be changed by an administrator for another user';
  end if;
  return new;
end;
$$;

create trigger protect_profile_role
before update on public.profiles
for each row execute procedure public.prevent_profile_role_change();

create or replace function public.prevent_store_ownership_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.owner_id is distinct from old.owner_id then
    raise exception 'Store ownership is immutable';
  end if;
  if new.status is distinct from old.status and not public.is_administrator() then
    raise exception 'Only administrators can change store approval status';
  end if;
  return new;
end;
$$;

create trigger protect_store_approval
before update on public.stores
for each row execute procedure public.prevent_store_ownership_change();

create or replace function public.prevent_order_financial_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.customer_id is distinct from old.customer_id
    or new.store_id is distinct from old.store_id
    or new.address_id is distinct from old.address_id
    or new.subtotal_cents is distinct from old.subtotal_cents
    or new.delivery_fee_cents is distinct from old.delivery_fee_cents
    or new.total_cents is distinct from old.total_cents then
    raise exception 'Order ownership and financial fields are immutable';
  end if;
  return new;
end;
$$;

create trigger protect_order_totals
before update on public.orders
for each row execute procedure public.prevent_order_financial_changes();

alter table public.profiles enable row level security;
alter table public.merchant_applications enable row level security;
alter table public.stores enable row level security;
alter table public.store_members enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.promotions enable row level security;
alter table public.addresses enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.store_subscriptions enable row level security;

create policy profiles_self_read on public.profiles
for select using (id = (select auth.uid()) or public.is_administrator());
create policy profiles_self_update on public.profiles
for update using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy merchant_applications_read on public.merchant_applications
for select using (user_id = (select auth.uid()) or public.is_administrator());

create policy stores_public_or_private_read on public.stores
for select using (
  status = 'active'
  or owner_id = (select auth.uid())
  or public.is_administrator()
  or public.is_store_operator(id)
);
create policy stores_operator_update on public.stores
for update using (public.is_store_operator(id) or public.is_administrator())
with check (public.is_store_operator(id) or public.is_administrator());

create policy store_members_read on public.store_members
for select using (
  user_id = (select auth.uid())
  or public.is_store_operator(store_id)
  or public.is_administrator()
);
create policy store_members_admin_write on public.store_members
for all using (public.is_administrator())
with check (public.is_administrator());

create policy categories_public_read on public.categories
for select using (true);

create policy products_public_read on public.products
for select using (
  is_active and exists (
    select 1 from public.stores s
    where s.id = store_id and s.status = 'active'
  )
);
create policy products_operator_insert on public.products
for insert with check (public.is_store_operator(store_id));
create policy products_operator_update on public.products
for update using (public.is_store_operator(store_id))
with check (public.is_store_operator(store_id));
create policy products_operator_delete on public.products
for delete using (public.is_store_operator(store_id));

create policy product_images_public_read on public.product_images
for select using (
  exists (
    select 1 from public.products p
    join public.stores s on s.id = p.store_id
    where p.id = product_id and p.is_active and s.status = 'active'
  )
);
create policy product_images_operator_insert on public.product_images
for insert with check (
  exists (
    select 1 from public.products p
    where p.id = product_id and public.is_store_operator(p.store_id)
  )
);
create policy product_images_operator_update on public.product_images
for update using (
  exists (
    select 1 from public.products p
    where p.id = product_id and public.is_store_operator(p.store_id)
  )
)
with check (
  exists (
    select 1 from public.products p
    where p.id = product_id and public.is_store_operator(p.store_id)
  )
);
create policy product_images_operator_delete on public.product_images
for delete using (
  exists (
    select 1 from public.products p
    where p.id = product_id and public.is_store_operator(p.store_id)
  )
);

create policy promotions_public_read on public.promotions
for select using (
  is_active and starts_at <= now() and (ends_at is null or ends_at > now())
  and exists (
    select 1 from public.stores s
    where s.id = store_id and s.status = 'active'
  )
);
create policy promotions_operator_insert on public.promotions
for insert with check (public.is_store_operator(store_id));
create policy promotions_operator_update on public.promotions
for update using (public.is_store_operator(store_id))
with check (public.is_store_operator(store_id));
create policy promotions_operator_delete on public.promotions
for delete using (public.is_store_operator(store_id));

create policy addresses_owner_or_delivery_store_read on public.addresses
for select using (
  user_id = (select auth.uid())
  or public.is_administrator()
  or exists (
    select 1 from public.orders o
    where o.address_id = id and public.is_store_operator(o.store_id)
  )
);
create policy addresses_owner_write on public.addresses
for all using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy carts_owner on public.carts
for all using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
create policy cart_items_owner on public.cart_items
for all using (
  exists (select 1 from public.carts c where c.id = cart_id and c.user_id = (select auth.uid()))
)
with check (
  exists (select 1 from public.carts c where c.id = cart_id and c.user_id = (select auth.uid()))
  and exists (
    select 1 from public.products p
    where p.id = product_id and p.is_active and p.store_id = (select store_id from public.carts where id = cart_id)
  )
);

create policy orders_customer_or_store_read on public.orders
for select using (
  customer_id = (select auth.uid())
  or public.is_store_operator(store_id)
  or public.is_administrator()
);
create policy order_items_customer_or_store_read on public.order_items
for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and (
        o.customer_id = (select auth.uid())
        or public.is_store_operator(o.store_id)
        or public.is_administrator()
      )
  )
);
create policy order_status_customer_or_store_read on public.order_status_history
for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and (
        o.customer_id = (select auth.uid())
        or public.is_store_operator(o.store_id)
        or public.is_administrator()
      )
  )
);

create policy subscriptions_store_read on public.store_subscriptions
for select using (
  public.is_store_operator(store_id) or public.is_administrator()
);

create or replace function public.apply_for_merchant(
  p_business_name text,
  p_tax_id text,
  p_contact_phone text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_application_id uuid;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if not exists (
    select 1 from public.profiles
    where id = v_user_id and role = 'customer'
  ) then raise exception 'Only customer accounts can apply'; end if;
  if length(btrim(coalesce(p_business_name, ''))) not between 2 and 120
    or length(btrim(coalesce(p_tax_id, ''))) not between 8 and 32
    or length(btrim(coalesce(p_contact_phone, ''))) not between 8 and 32 then
    raise exception 'Invalid merchant application fields';
  end if;

  insert into public.merchant_applications(user_id, business_name, tax_id, contact_phone)
  values (v_user_id, btrim(p_business_name), btrim(p_tax_id), btrim(p_contact_phone))
  on conflict (user_id) do update
    set business_name = excluded.business_name,
        tax_id = excluded.tax_id,
        contact_phone = excluded.contact_phone,
        status = 'pending',
        reviewed_by = null,
        reviewed_at = null,
        rejection_reason = null,
        updated_at = now()
    where public.merchant_applications.status = 'rejected'
  returning id into v_application_id;

  if v_application_id is null then
    raise exception 'An application is already pending or approved';
  end if;
  return v_application_id;
end;
$$;

create or replace function public.approve_merchant(p_application_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  if not public.is_administrator() then raise exception 'Administrator permission required'; end if;
  select user_id into v_user_id
  from public.merchant_applications
  where id = p_application_id and status = 'pending'
  for update;
  if not found then raise exception 'Pending application not found'; end if;
  if v_user_id = (select auth.uid()) then
    raise exception 'Administrators cannot approve their own account';
  end if;

  update public.profiles set role = 'merchant', updated_at = now()
  where id = v_user_id and role = 'customer';
  if not found then raise exception 'Applicant is not eligible for merchant approval'; end if;

  update public.merchant_applications
  set status = 'approved', reviewed_by = (select auth.uid()),
      reviewed_at = now(), updated_at = now()
  where id = p_application_id;
end;
$$;

create or replace function public.reject_merchant(p_application_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_administrator() then raise exception 'Administrator permission required'; end if;
  if length(btrim(coalesce(p_reason, ''))) not between 3 and 500 then
    raise exception 'A rejection reason is required';
  end if;
  update public.merchant_applications
  set status = 'rejected', reviewed_by = (select auth.uid()),
      reviewed_at = now(), rejection_reason = btrim(p_reason), updated_at = now()
  where id = p_application_id and status = 'pending' and user_id <> (select auth.uid());
  if not found then raise exception 'Pending application not found'; end if;
end;
$$;

create or replace function public.create_store(
  p_name text,
  p_slug text,
  p_category text,
  p_description text default null,
  p_address text default null,
  p_neighborhood text default null,
  p_phone text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_store_id uuid;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if not exists (
    select 1 from public.profiles where id = v_user_id and role = 'merchant'
  ) then raise exception 'Approved merchant account required'; end if;
  if length(btrim(coalesce(p_name, ''))) not between 2 and 120
    or length(btrim(coalesce(p_category, ''))) not between 2 and 80
    or coalesce(p_slug, '') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    or length(p_slug) not between 3 and 60 then
    raise exception 'Invalid store name, category, or slug';
  end if;
  if p_description is not null and length(p_description) > 1000 then
    raise exception 'Description is too long';
  end if;

  insert into public.stores(
    owner_id, name, slug, category, description, address, neighborhood, phone, status, is_open
  )
  values (
    v_user_id, btrim(p_name), p_slug, btrim(p_category), nullif(btrim(p_description), ''),
    nullif(btrim(p_address), ''), nullif(btrim(p_neighborhood), ''),
    nullif(btrim(p_phone), ''), 'pending', false
  )
  returning id into v_store_id;

  insert into public.store_members(store_id, user_id, role)
  values (v_store_id, v_user_id, 'owner');
  return v_store_id;
end;
$$;

create or replace function public.review_store(p_store_id uuid, p_approve boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_administrator() then raise exception 'Administrator permission required'; end if;
  if p_approve is null then raise exception 'Approval decision is required'; end if;
  update public.stores
  set status = case when p_approve then 'active'::public.store_status else 'suspended'::public.store_status end,
      is_open = p_approve,
      updated_at = now()
  where id = p_store_id and status = 'pending';
  if not found then raise exception 'Pending store not found'; end if;
end;
$$;

create or replace function public.create_order(
  p_address_id uuid,
  p_store_id uuid,
  p_items jsonb,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_customer uuid := (select auth.uid());
  v_subtotal bigint := 0;
  v_delivery bigint;
  v_line_total bigint;
  v_item jsonb;
  v_product public.products%rowtype;
  v_quantity integer;
  v_seen_products uuid[] := array[]::uuid[];
  v_store public.stores%rowtype;
begin
  if v_customer is null then raise exception 'Authentication required'; end if;
  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Items must be a JSON array';
  end if;
  if jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'Items must be a non-empty array with at most 50 entries';
  end if;
  if p_notes is not null and length(p_notes) > 500 then raise exception 'Notes are too long'; end if;
  if not exists (
    select 1 from public.addresses where id = p_address_id and user_id = v_customer
  ) then raise exception 'Invalid address'; end if;

  select * into v_store
  from public.stores
  where id = p_store_id and status = 'active' and is_open
  for share;
  if not found then raise exception 'Store unavailable'; end if;
  v_delivery := v_store.delivery_fee_cents;

  for v_item in select value from jsonb_array_elements(p_items) as items(value) loop
    if jsonb_typeof(v_item) is distinct from 'object' then
      raise exception 'Each order item must be an object';
    end if;
    if (select count(*) from jsonb_object_keys(v_item)) <> 2
      or coalesce(jsonb_typeof(v_item->'product_id') <> 'string', true)
      or coalesce(jsonb_typeof(v_item->'quantity') <> 'number', true)
      or coalesce((v_item->>'quantity') !~ '^[1-9][0-9]*$', true) then
      raise exception 'Invalid order item';
    end if;

    v_quantity := (v_item->>'quantity')::integer;
    if v_quantity > 99 then raise exception 'Quantity exceeds maximum'; end if;
    select * into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
      and store_id = p_store_id and is_active
    for update;
    if not found then raise exception 'Invalid product'; end if;
    if v_product.id = any(v_seen_products) then raise exception 'Duplicate product'; end if;
    v_seen_products := array_append(v_seen_products, v_product.id);
    if v_product.stock_quantity < v_quantity then raise exception 'Insufficient stock'; end if;

    v_line_total := v_product.price_cents::bigint * v_quantity;
    v_subtotal := v_subtotal + v_line_total;
    if v_line_total > 2147483647 or v_subtotal + v_delivery > 2147483647 then
      raise exception 'Order total exceeds supported maximum';
    end if;

    update public.products
    set stock_quantity = stock_quantity - v_quantity, updated_at = now()
    where id = v_product.id;
  end loop;

  insert into public.orders(
    customer_id, store_id, address_id, subtotal_cents, delivery_fee_cents, total_cents, notes
  )
  values (
    v_customer, p_store_id, p_address_id, v_subtotal::integer,
    v_delivery::integer, (v_subtotal + v_delivery)::integer, p_notes
  )
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items) as items(value) loop
    select * into v_product
    from public.products where id = (v_item->>'product_id')::uuid;
    v_quantity := (v_item->>'quantity')::integer;
    insert into public.order_items(
      order_id, product_id, product_name, unit_price_cents, quantity, line_total_cents
    )
    values (
      v_order_id, v_product.id, v_product.name, v_product.price_cents, v_quantity,
      (v_product.price_cents::bigint * v_quantity)::integer
    );
  end loop;

  insert into public.order_status_history(order_id, status, changed_by)
  values (v_order_id, 'pending', v_customer);
  return v_order_id;
end;
$$;

create or replace function public.update_order_status(
  p_order_id uuid,
  p_next_status public.order_status
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders%rowtype;
  v_is_admin boolean := public.is_administrator();
  v_is_store_operator boolean;
  v_is_customer_cancel boolean;
  v_item record;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  if p_next_status is null then raise exception 'Invalid order status'; end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Order not found'; end if;

  v_is_store_operator := public.is_store_operator(v_order.store_id);
  v_is_customer_cancel := v_order.customer_id = (select auth.uid())
    and v_order.status = 'pending' and p_next_status = 'cancelled';
  if not v_is_admin and not v_is_store_operator and not v_is_customer_cancel then
    raise exception 'Not authorized to update this order';
  end if;

  if not v_is_admin and not v_is_customer_cancel then
    if not (
      (v_order.status = 'pending' and p_next_status in ('confirmed', 'cancelled'))
      or (v_order.status = 'confirmed' and p_next_status in ('preparing', 'cancelled'))
      or (v_order.status = 'preparing' and p_next_status in ('ready', 'cancelled'))
      or (v_order.status = 'ready' and p_next_status = 'in_delivery')
      or (v_order.status = 'in_delivery' and p_next_status = 'delivered')
    ) then raise exception 'Invalid order status transition'; end if;
  end if;

  if v_order.status in ('delivered', 'cancelled') or p_next_status = v_order.status then
    raise exception 'Order is already in a terminal or unchanged state';
  end if;
  if p_next_status = 'cancelled' then
    for v_item in
      select product_id, quantity from public.order_items
      where order_id = p_order_id and product_id is not null
    loop
      update public.products
      set stock_quantity = stock_quantity + v_item.quantity, updated_at = now()
      where id = v_item.product_id;
    end loop;
  end if;

  update public.orders set status = p_next_status, updated_at = now()
  where id = p_order_id;
  insert into public.order_status_history(order_id, status, changed_by)
  values (p_order_id, p_next_status, (select auth.uid()));
end;
$$;

revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant usage on type public.marketplace_role, public.store_status, public.order_status to anon, authenticated;

grant select (
  id, name, slug, description, category, address, neighborhood, phone,
  cover_image_url, status, is_open, created_at, updated_at
) on public.stores to anon, authenticated;
grant select on public.categories, public.product_images, public.promotions to anon, authenticated;
grant select (
  id, store_id, category_id, name, description, price_cents,
  compare_at_cents, unit, is_active, created_at, updated_at
) on public.products to anon, authenticated;
grant select on public.profiles, public.merchant_applications, public.store_members to authenticated;
grant update (full_name, avatar_url, phone, updated_at) on public.profiles to authenticated;
grant update (
  name, slug, description, category, address, neighborhood, phone,
  cover_image_url, delivery_fee_cents, is_open, updated_at
) on public.stores to authenticated;
grant select, insert, update, delete on public.store_members to authenticated;
grant insert, update, delete on public.products to authenticated;
grant insert, update, delete on public.product_images to authenticated;
grant insert, update, delete on public.promotions to authenticated;
grant select, insert, update, delete on public.addresses, public.carts, public.cart_items to authenticated;
grant select on public.orders, public.order_items, public.order_status_history, public.store_subscriptions to authenticated;

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.prevent_profile_role_change() from public, anon, authenticated;
revoke all on function public.prevent_store_ownership_change() from public, anon, authenticated;
revoke all on function public.prevent_order_financial_changes() from public, anon, authenticated;
revoke all on function public.is_administrator() from public;
revoke all on function public.is_store_operator(uuid) from public;
revoke all on function public.get_my_stores() from public, anon;
grant execute on function public.is_administrator() to anon, authenticated;
grant execute on function public.is_store_operator(uuid) to anon, authenticated;
grant execute on function public.get_my_stores() to authenticated;

revoke all on function public.apply_for_merchant(text, text, text) from public, anon;
revoke all on function public.approve_merchant(uuid) from public, anon;
revoke all on function public.reject_merchant(uuid, text) from public, anon;
revoke all on function public.create_store(text, text, text, text, text, text, text) from public, anon;
revoke all on function public.review_store(uuid, boolean) from public, anon;
revoke all on function public.create_order(uuid, uuid, jsonb, text) from public, anon;
revoke all on function public.update_order_status(uuid, public.order_status) from public, anon;
grant execute on function public.apply_for_merchant(text, text, text) to authenticated;
grant execute on function public.approve_merchant(uuid) to authenticated;
grant execute on function public.reject_merchant(uuid, text) to authenticated;
grant execute on function public.create_store(text, text, text, text, text, text, text) to authenticated;
grant execute on function public.review_store(uuid, boolean) to authenticated;
grant execute on function public.create_order(uuid, uuid, jsonb, text) to authenticated;
grant execute on function public.update_order_status(uuid, public.order_status) to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values (
  'store-assets', 'store-assets', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy "ZUPPI store assets are public"
on storage.objects for select
using (bucket_id = 'store-assets');

create policy "ZUPPI store operators upload assets"
on storage.objects for insert
with check (
  bucket_id = 'store-assets'
  and split_part(name, '/', 1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_store_operator(split_part(name, '/', 1)::uuid)
);

create policy "ZUPPI store operators update assets"
on storage.objects for update
using (
  bucket_id = 'store-assets'
  and split_part(name, '/', 1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_store_operator(split_part(name, '/', 1)::uuid)
)
with check (
  bucket_id = 'store-assets'
  and split_part(name, '/', 1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_store_operator(split_part(name, '/', 1)::uuid)
);

create policy "ZUPPI store operators delete assets"
on storage.objects for delete
using (
  bucket_id = 'store-assets'
  and split_part(name, '/', 1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_store_operator(split_part(name, '/', 1)::uuid)
);
