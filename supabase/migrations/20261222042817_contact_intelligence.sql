create type public.source_access_status as enum (
    'pending',
    'permitted',
    'restricted',
    'revoked'
);

create type public.contact_type as enum (
    'email',
    'phone'
);

create type public.contact_verification_status as enum (
    'unverified',
    'format_valid',
    'verified',
    'invalid'
);

create type public.contact_outreach_status as enum (
    'pending_review',
    'eligible',
    'suppressed'
);

create table public.contact_sources (
    id uuid primary key default gen_random_uuid(),

    workspace_id uuid not null
        references public.workspaces(id)
        on delete cascade,

    name text not null,
    url text not null,

    access_status public.source_access_status
        not null default 'pending',

    automated_access boolean not null default false,

    business_contact_collection boolean
        not null default false,

    permission_evidence text,

    reviewed_by uuid
        references public.profiles(id)
        on delete set null,

    reviewed_at timestamptz,

    created_by uuid
        references public.profiles(id)
        on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (workspace_id, url),
    unique (id, workspace_id)
);

create table public.contacts (
    id uuid primary key default gen_random_uuid(),

    workspace_id uuid not null
        references public.workspaces(id)
        on delete cascade,

    type public.contact_type not null,

    value text not null,
    normalized_value text not null,

    verification_status
        public.contact_verification_status
        not null default 'unverified',

    outreach_status
        public.contact_outreach_status
        not null default 'pending_review',

    discovered_at timestamptz not null default now(),
    last_seen_at timestamptz not null default now(),

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (workspace_id, type, normalized_value),
    unique (id, workspace_id)
);

create table public.contact_discoveries (
    id uuid primary key default gen_random_uuid(),

    workspace_id uuid not null
        references public.workspaces(id)
        on delete cascade,

    contact_id uuid not null,
    source_id uuid not null,

    source_url text not null,

    discovered_at timestamptz not null default now(),

    foreign key (contact_id, workspace_id)
        references public.contacts(id, workspace_id)
        on delete cascade,

    foreign key (source_id, workspace_id)
        references public.contact_sources(id, workspace_id)
        on delete cascade,

    unique (contact_id, source_id, source_url)
);

create table public.contact_suppressions (
    id uuid primary key default gen_random_uuid(),

    workspace_id uuid not null
        references public.workspaces(id)
        on delete cascade,

    type public.contact_type not null,
    normalized_value text not null,

    reason text not null,

    created_by uuid
        references public.profiles(id)
        on delete set null,

    created_at timestamptz not null default now(),

    unique (workspace_id, type, normalized_value)
);

create index idx_contact_sources_workspace
    on public.contact_sources(workspace_id);

create index idx_contact_sources_status
    on public.contact_sources(workspace_id, access_status);

create index idx_contacts_workspace_type
    on public.contacts(workspace_id, type);

create index idx_contacts_verification
    on public.contacts(workspace_id, verification_status);

create index idx_contacts_outreach
    on public.contacts(workspace_id, outreach_status);

create index idx_contacts_discovered
    on public.contacts(workspace_id, discovered_at desc);

create index idx_contact_discoveries_contact
    on public.contact_discoveries(contact_id);

create index idx_contact_discoveries_source
    on public.contact_discoveries(source_id);

insert into public.permissions (key, description)
values
    ('contacts.read', 'View workspace contacts'),
    ('contacts.manage', 'Manage workspace contacts'),
    ('contacts.export', 'Export eligible workspace contacts'),
    ('sources.read', 'View workspace contact sources'),
    ('sources.manage', 'Manage workspace contact sources'),
    ('sources.review', 'Review source access permissions')
on conflict (key) do nothing;

alter table public.contact_sources
    enable row level security;

alter table public.contacts
    enable row level security;

alter table public.contact_discoveries
    enable row level security;

alter table public.contact_suppressions
    enable row level security;

create policy contact_sources_select
on public.contact_sources
for select
to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'sources.read'
    )
);

create policy contacts_select
on public.contacts
for select
to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'contacts.read'
    )
);

create policy contact_discoveries_select
on public.contact_discoveries
for select
to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'contacts.read'
    )
    and private.has_workspace_permission(
        workspace_id,
        'sources.read'
    )
);

create policy contact_suppressions_select
on public.contact_suppressions
for select
to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'contacts.manage'
    )
);

revoke all on public.contact_sources
    from anon, authenticated;

revoke all on public.contacts
    from anon, authenticated;

revoke all on public.contact_discoveries
    from anon, authenticated;

revoke all on public.contact_suppressions
    from anon, authenticated;

grant select on public.contact_sources
    to authenticated;

grant select on public.contacts
    to authenticated;

grant select on public.contact_discoveries
    to authenticated;

grant select on public.contact_suppressions
    to authenticated;

create trigger contact_sources_updated_at
before update on public.contact_sources
for each row
execute function public.set_updated_at();

create trigger contacts_updated_at
before update on public.contacts
for each row
execute function public.set_updated_at();
