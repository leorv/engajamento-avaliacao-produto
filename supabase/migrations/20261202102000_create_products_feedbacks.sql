begin;

create table public.products_feedbacks (
  id text primary key,
  score integer not null check (score between 1 and 5),
  comment text not null check (
    char_length(comment) <= 2000 and comment ~ '[^[:space:]]'
  ),
  created_at timestamptz not null default now(),
  created_by text not null references public.accounts (id),
  product_id text not null references public.products (id)
);

create index products_feedbacks_product_created_id_idx
  on public.products_feedbacks (product_id, created_at desc, id desc);

alter table public.products_feedbacks enable row level security;
revoke all on table public.products_feedbacks from public, anon, authenticated, service_role;
grant select, insert on table public.products_feedbacks to service_role;

create function public.list_product_feedback_page(
  target_product_id text,
  before_created_at timestamptz default null,
  before_id text default null
)
returns table (id text, score integer, comment text, created_at timestamptz)
language sql
stable
set search_path = ''
as $$
  select feedback.id, feedback.score, feedback.comment, feedback.created_at
  from public.products_feedbacks as feedback
  where feedback.product_id = target_product_id
    and (
      before_created_at is null
      or (feedback.created_at, feedback.id) < (before_created_at, before_id)
    )
  order by feedback.created_at desc, feedback.id desc
  limit 100;
$$;

revoke all on function public.list_product_feedback_page(text, timestamptz, text)
  from public, anon, authenticated, service_role;
grant execute on function public.list_product_feedback_page(text, timestamptz, text)
  to service_role;

commit;
