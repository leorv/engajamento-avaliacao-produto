begin;

alter table public.products
  add column price numeric(12, 2) check (price >= 0);

commit;
