create extension if not exists pgcrypto;

create type marketplace_role as enum ('customer', 'merchant', 'administrator');
create type store_status as enum ('draft', 'pending', 'active', 'suspended');
create type order_status as enum ('pending', 'confirmed', 'preparing', 'ready', 'in_delivery', 'delivered', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role marketplace_role not null default 'customer',
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  name text not null,
  slug text not null unique,
  description text,
  category text,
  address text,
  neighborhood text,
  phone text,
  cover_image_url text,
  status store_status not null default 'pending',
  is_open boolean not null default true,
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
  name text not null,
  description text,
  price_cents integer not null check (price_cents >= 0),
  compare_at_cents integer check (compare_at_cents is null or compare_at_cents >= 0),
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
  quantity integer not null check (quantity > 0),
  unique(cart_id, product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  store_id uuid not null references public.stores(id),
  address_id uuid references public.addresses(id),
  status order_status not null default 'pending',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  delivery_fee_cents integer not null default 0 check (delivery_fee_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_name text not null,
  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity integer not null check (quantity > 0),
  line_total_cents integer not null check (line_total_cents >= 0)
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status order_status not null,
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
create index products_store_active_idx on public.products(store_id, is_active);
create index product_images_product_idx on public.product_images(product_id, sort_order);
create index cart_items_cart_idx on public.cart_items(cart_id);
create index orders_customer_created_idx on public.orders(customer_id, created_at desc);
create index orders_store_created_idx on public.orders(store_id, created_at desc);
create index order_items_order_idx on public.order_items(order_id);
create index order_status_history_order_idx on public.order_status_history(order_id, created_at);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_administrator()
returns boolean language sql security definer stable set search_path = public as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'administrator');
$$;

create or replace function public.is_store_member(p_store_id uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists(
    select 1 from public.store_members sm
    where sm.store_id = p_store_id and sm.user_id = auth.uid()
  );
$$;

create or replace function public.prevent_profile_role_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_administrator() and new.role is distinct from old.role then
    raise exception 'Customer cannot change their own role';
  end if;
  return new;
end $$;

create trigger protect_profile_role
before update on public.profiles
for each row execute procedure public.prevent_profile_role_change();

alter table public.profiles enable row level security;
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

create policy profiles_self_read on public.profiles for select using (id = auth.uid() or public.is_administrator());
create policy profiles_self_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy stores_public_read on public.stores for select using (status = 'active' or public.is_administrator() or public.is_store_member(id));
create policy stores_member_write on public.stores for update using (public.is_administrator() or public.is_store_member(id)) with check (public.is_administrator() or public.is_store_member(id));
create policy store_members_read on public.store_members for select using (public.is_administrator() or user_id = auth.uid() or public.is_store_member(store_id));
create policy store_members_admin_write on public.store_members for all using (public.is_administrator()) with check (public.is_administrator());
create policy categories_public_read on public.categories for select using (true);
create policy products_public_read on public.products for select using (is_active and exists(select 1 from public.stores s where s.id = store_id and s.status = 'active'));
create policy products_store_write on public.products for all using (public.is_store_member(store_id) or public.is_administrator()) with check (public.is_store_member(store_id) or public.is_administrator());
create policy product_images_public_read on public.product_images for select using (exists(select 1 from public.products p join public.stores s on s.id=p.store_id where p.id=product_id and p.is_active and s.status='active'));
create policy product_images_store_write on public.product_images for all using (exists(select 1 from public.products p where p.id=product_id and public.is_store_member(p.store_id))) with check (exists(select 1 from public.products p where p.id=product_id and public.is_store_member(p.store_id)));
create policy promotions_public_read on public.promotions for select using (is_active and exists(select 1 from public.stores s where s.id=store_id and s.status='active'));
create policy promotions_store_write on public.promotions for all using (public.is_store_member(store_id) or public.is_administrator()) with check (public.is_store_member(store_id) or public.is_administrator());
create policy addresses_private on public.addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy carts_private on public.carts for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy cart_items_private on public.cart_items for all using (exists(select 1 from public.carts c where c.id=cart_id and c.user_id=auth.uid())) with check (exists(select 1 from public.carts c where c.id=cart_id and c.user_id=auth.uid()));
create policy orders_customer_read on public.orders for select using (customer_id=auth.uid() or public.is_store_member(store_id) or public.is_administrator());
create policy orders_store_update on public.orders for update using (public.is_store_member(store_id) or public.is_administrator()) with check (public.is_store_member(store_id) or public.is_administrator());
create policy order_items_customer_or_store_read on public.order_items for select using (exists(select 1 from public.orders o where o.id=order_id and (o.customer_id=auth.uid() or public.is_store_member(o.store_id) or public.is_administrator())));
create policy order_status_read on public.order_status_history for select using (exists(select 1 from public.orders o where o.id=order_id and (o.customer_id=auth.uid() or public.is_store_member(o.store_id) or public.is_administrator())));
create policy subscriptions_store_read on public.store_subscriptions for select using (public.is_store_member(store_id) or public.is_administrator());

create or replace function public.create_order(p_address_id uuid, p_store_id uuid, p_items jsonb, p_notes text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_order_id uuid; v_customer uuid := auth.uid(); v_subtotal integer := 0; v_delivery integer := 0; v_item jsonb; v_product public.products%rowtype; v_quantity integer;
begin
  if v_customer is null then raise exception 'Authentication required'; end if;
  if not exists(select 1 from public.addresses where id=p_address_id and user_id=v_customer) then raise exception 'Invalid address'; end if;
  if not exists(select 1 from public.stores where id=p_store_id and status='active') then raise exception 'Store unavailable'; end if;
  if jsonb_array_length(p_items) = 0 then raise exception 'Empty order'; end if;
  v_order_id := gen_random_uuid();
  insert into public.orders(id, customer_id, store_id, address_id, subtotal_cents, delivery_fee_cents, total_cents, notes)
  values(v_order_id, v_customer, p_store_id, p_address_id, 0, v_delivery, 0, p_notes);
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_quantity := (v_item->>'quantity')::integer;
    if v_quantity is null or v_quantity < 1 or v_quantity > 99 then raise exception 'Invalid quantity'; end if;
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and store_id=p_store_id and is_active=true for update;
    if not found then raise exception 'Invalid product'; end if;
    if v_product.stock_quantity < v_quantity then raise exception 'Insufficient stock'; end if;
    update public.products set stock_quantity=stock_quantity-v_quantity, updated_at=now() where id=v_product.id;
    insert into public.order_items(order_id, product_id, product_name, unit_price_cents, quantity, line_total_cents)
    values(v_order_id, v_product.id, v_product.name, v_product.price_cents, v_quantity, v_product.price_cents*v_quantity);
    v_subtotal := v_subtotal + v_product.price_cents*v_quantity;
  end loop;
  update public.orders set subtotal_cents=v_subtotal, total_cents=v_subtotal+v_delivery where id=v_order_id;
  insert into public.order_status_history(order_id,status,changed_by) values(v_order_id,'pending',v_customer);
  return v_order_id;
end $$;

grant execute on function public.create_order(uuid, uuid, jsonb, text) to authenticated;
insert into storage.buckets(id, name, public) values ('store-assets','store-assets',true) on conflict(id) do nothing;

create policy "Store assets are publicly readable"
on storage.objects for select
using (bucket_id = 'store-assets');

create policy "Store members upload assets"
on storage.objects for insert
with check (
  bucket_id = 'store-assets'
  and public.is_store_member((storage.foldername(name))[1]::uuid)
);

create policy "Store members update assets"
on storage.objects for update
using (
  bucket_id = 'store-assets'
  and public.is_store_member((storage.foldername(name))[1]::uuid)
)
with check (
  bucket_id = 'store-assets'
  and public.is_store_member((storage.foldername(name))[1]::uuid)
);

create policy "Store members delete assets"
on storage.objects for delete
using (
  bucket_id = 'store-assets'
  and public.is_store_member((storage.foldername(name))[1]::uuid)
);
