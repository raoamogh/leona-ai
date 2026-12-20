create extension if not exists pgcrypto;

create type public.organization_role as enum (
    'owner',
    'admin',
    'member'
);

create type public.workspace_role as enum (
    'admin',
    'editor',
    'viewer'
);

create table public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    avatar_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.organizations (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    slug text not null unique,
    created_by uuid references auth.users(id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.organization_members (
    organization_id uuid not null
        references public.organizations(id) on delete cascade,
    user_id uuid not null
        references auth.users(id) on delete cascade,
    role public.organization_role not null default 'member',
    created_at timestamptz not null default now(),

    primary key (organization_id, user_id)
);

create index organization_members_user_idx
    on public.organization_members(user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger organizations_updated_at
before update on public.organizations
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (
        id,
        full_name
    )
    values (
        new.id,
        new.raw_user_meta_data ->> 'full_name'
    )
    on conflict (id) do nothing;

    return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id, full_name)
select
    id,
    raw_user_meta_data ->> 'full_name'
from auth.users
on conflict (id) do nothing;
