-- Klantomgeving Cycling Incubators. Plak dit in Supabase > SQL Editor.
-- Kies bij het aanmaken van het project een EU-regio. Zet daarna bij Authentication > Providers > Email
-- "Allow new users to sign up" UIT en nodig klanten uit via Authentication > Users > Invite.

create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  is_admin boolean not null default false,
  client_id uuid references clients(id)
);

create table responses (
  client_id uuid references clients(id) on delete cascade,
  doc_key text not null,
  data jsonb not null default '{}',
  updated_at timestamptz default now(),
  updated_by uuid references auth.users,
  primary key (client_id, doc_key)
);

create table approvals (
  client_id uuid references clients(id) on delete cascade,
  doc_key text not null,
  naam text not null,
  approved_at timestamptz default now(),
  primary key (client_id, doc_key)
);

create table reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  maand text not null,
  data jsonb not null default '{}',
  created_at timestamptz default now()
);

create or replace function is_admin() returns boolean
language sql security definer set search_path = public stable as
$$ select coalesce((select is_admin from profiles where id = auth.uid()), false) $$;

create or replace function my_client() returns uuid
language sql security definer set search_path = public stable as
$$ select client_id from profiles where id = auth.uid() $$;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$ begin insert into profiles (id, email) values (new.id, new.email); return new; end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function handle_new_user();

alter table clients enable row level security;
alter table profiles enable row level security;
alter table responses enable row level security;
alter table approvals enable row level security;
alter table reports enable row level security;

create policy "profiel zien" on profiles for select using (id = auth.uid() or is_admin());
create policy "profiel beheren" on profiles for all using (is_admin()) with check (is_admin());

create policy "klant zien" on clients for select using (id = my_client() or is_admin());
create policy "klant beheren" on clients for all using (is_admin()) with check (is_admin());

create policy "antwoorden zien" on responses for select using (client_id = my_client() or is_admin());
create policy "antwoorden schrijven" on responses for insert with check (client_id = my_client() or is_admin());
create policy "antwoorden wijzigen" on responses for update using (client_id = my_client() or is_admin());

create policy "akkoord zien" on approvals for select using (client_id = my_client() or is_admin());
create policy "akkoord geven" on approvals for insert with check (client_id = my_client() or is_admin());

create policy "rapport zien" on reports for select using (client_id = my_client() or is_admin());
create policy "rapport beheren" on reports for all using (is_admin()) with check (is_admin());

-- Maak jezelf beheerder nadat je bent ingelogd:
-- update profiles set is_admin = true where email = 'loek@cyclingincubators.com';
