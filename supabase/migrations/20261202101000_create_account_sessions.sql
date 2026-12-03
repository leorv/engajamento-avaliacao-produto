begin;

grant select (id, first_name, last_name, email, password, active)
  on table public.accounts to service_role;

create table public.account_sessions (
  token_hash text primary key,
  account_id text not null references public.accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index account_sessions_account_id_idx
  on public.account_sessions (account_id);

alter table public.account_sessions enable row level security;
revoke all on table public.account_sessions from public, anon, authenticated, service_role;
grant select, insert on table public.account_sessions to service_role;

commit;
