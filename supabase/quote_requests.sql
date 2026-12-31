-- Quote requests from the public website.
-- Run once in the Supabase SQL editor, in a project of its own (not the shop app's).
-- Visitors can add a request. They can't read, change or delete any.
create table public.quote_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  company text check (char_length(company) <= 160),
  phone text not null check (char_length(phone) between 7 and 40),
  email text not null check (char_length(email) <= 200 and email like '%_@_%'),
  method text not null check (method in ('Pickup in Bensalem', 'Delivery')),
  zip text check (char_length(zip) <= 12),
  notes text check (char_length(notes) <= 3000),
  items jsonb not null check (
    jsonb_typeof(items) = 'array'
    and jsonb_array_length(items) between 1 and 50
    and pg_column_size(items) < 20000
  )
);

alter table public.quote_requests enable row level security;

-- Supabase may grant broad access by default, so clear it, then allow adding only these fields.
revoke all on public.quote_requests from public, anon, authenticated;
grant insert (name, company, phone, email, method, zip, notes, items)
  on public.quote_requests to anon;

create policy "Website visitors can send a quote request"
  on public.quote_requests for insert to anon with check (true);
