create type public.workspace_status as enum (
    'active',
    'paused',
    'archived'
);

create type public.workspace_type as enum (
    'application',
    'saas',
    'website',
    'brand',
    'business',
    'other'
);

create table public.workspaces (
    id uuid primary key default gen_random_uuid(),

    organization_id uuid not null
        references public.organizations(id) on delete cascade,

    name text not null,
    slug text not null,
    description text,

    type public.workspace_type not null default 'other',
    status public.workspace_status not null default 'active',

    website_url text,
    app_store_url text,
    google_play_url text,

    timezone text not null default 'UTC',
    settings jsonb not null default '{}'::jsonb,

    created_by uuid
        references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (organization_id, slug),
    unique (id, organization_id)
);

create table public.workspace_members (
    workspace_id uuid not null,
    organization_id uuid not null,
    user_id uuid not null,

    role public.workspace_role not null default 'viewer',

    created_at timestamptz not null default now(),

    primary key (workspace_id, user_id),

    foreign key (workspace_id, organization_id)
        references public.workspaces(id, organization_id)
        on delete cascade,

    foreign key (organization_id, user_id)
        references public.organization_members(
            organization_id,
            user_id
        )
        on delete cascade
);

create table public.permissions (
    key text primary key,
    description text not null
);

insert into public.permissions (key, description)
values
    ('workspace.read', 'View workspace information'),
    ('workspace.manage', 'Manage workspace settings'),
    ('research.read', 'View research results'),
    ('research.execute', 'Execute research operations'),
    ('scrapers.read', 'View extraction jobs'),
    ('scrapers.execute', 'Create extraction jobs'),
    ('scrapers.manage', 'Manage source configurations'),
    ('datasets.read', 'View collected datasets'),
    ('datasets.export', 'Export collected datasets'),
    ('content.read', 'View content'),
    ('content.create', 'Create content'),
    ('content.publish', 'Publish approved content'),
    ('campaigns.manage', 'Manage campaigns'),
    ('outreach.execute', 'Execute authorized outreach'),
    ('agents.execute', 'Execute AI agents'),
    ('workflows.manage', 'Manage workflows'),
    ('analytics.read', 'View analytics'),
    ('revenue.read', 'View revenue'),
    ('approvals.manage', 'Manage approval requests'),
    ('team.manage', 'Manage workspace members'),
    ('integrations.manage', 'Manage integrations');

create table public.workspace_member_permissions (
    workspace_id uuid not null,
    user_id uuid not null,

    permission_key text not null
        references public.permissions(key) on delete cascade,

    granted boolean not null default true,

    primary key (
        workspace_id,
        user_id,
        permission_key
    ),

    foreign key (workspace_id, user_id)
        references public.workspace_members(
            workspace_id,
            user_id
        )
        on delete cascade
);

create index workspaces_organization_idx
    on public.workspaces(organization_id);

create index workspace_members_user_idx
    on public.workspace_members(user_id);

create trigger workspaces_updated_at
before update on public.workspaces
for each row execute function public.set_updated_at();
