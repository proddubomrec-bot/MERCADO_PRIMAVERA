create policy products_operator_read on public.products
for select using (
  public.is_store_operator(store_id) or public.is_administrator()
);

create policy product_images_operator_read on public.product_images
for select using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and (public.is_store_operator(p.store_id) or public.is_administrator())
  )
);
