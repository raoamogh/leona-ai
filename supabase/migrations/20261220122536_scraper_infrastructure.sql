create type public.connector_status as enum (
    'not_configured',
    'active',
    'disabled',
    'error'
);

create type public.job_status as enum (
    'queued',
    'running',
    'paused',
    'completed',
    'failed',
    'cancelled'
);

create type public.log_level as enum (
    'debug',
    'info',
    'warning',
    'error'
);

create table public.source_connectors (
    id text primary key,
    name text not null,
    description text,
    access_method text not null,
    enabled boolean not null default false,
    capabilities jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now()
);

insert into public.source_connectors (
    id,
    name,
    access_method
)
values
    ('website', 'Website Extractor', 'http'),
    ('search', 'Search Engine', 'api'),
    ('youtube', 'YouTube', 'api'),
    ('instagram', 'Instagram', 'api'),
    ('facebook', 'Facebook', 'api'),
    ('linkedin', 'LinkedIn', 'api'),
    ('tiktok', 'TikTok', 'api'),
    ('reddit', 'Reddit', 'api'),
    ('x', 'X / Twitter', 'api'),
    ('rss', 'RSS Feeds', 'rss'),
    ('app-store', 'Apple App Store', 'api'),
    ('google-play', 'Google Play', 'approved_source');

create table public.scraper_configs (
    id uuid primary key default gen_random_uuid(),

    workspace_id uuid not null
        references public.workspaces(id) on delete cascade,

    connector_id text not null
        references public.source_connectors(id),

    name text not null,
    description text,

    status public.connector_status
        not null default 'not_configured',

    configuration jsonb not null default '{}'::jsonb,

    created_by uuid
        references auth.users(id) on delete set null,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (id, workspace_id)
);

create table public.extraction_jobs (
    id uuid primary key default gen_random_uuid(),

    workspace_id uuid not null
        references public.workspaces(id) on delete cascade,

    scraper_id uuid not null,

    name text not null,
    status public.job_status not null default 'queued',

    parameters jsonb not null default '{}'::jsonb,

    progress integer not null default 0
        check (progress between 0 and 100),

    records_processed bigint not null default 0
        check (records_processed >= 0),

    records_collected bigint not null default 0
        check (records_collected >= 0),

    records_failed bigint not null default 0
        check (records_failed >= 0),

    priority integer not null default 5
        check (priority between 1 and 10),

    max_attempts integer not null default 3
        check (max_attempts between 1 and 10),

    attempt_count integer not null default 0
        check (attempt_count >= 0),

    error_message text,
    workflow_id text unique,

    created_by uuid
        references auth.users(id) on delete set null,

    scheduled_at timestamptz,
    started_at timestamptz,
    completed_at timestamptz,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (id, workspace_id),

    foreign key (scraper_id, workspace_id)
        references public.scraper_configs(id, workspace_id)
        on delete restrict
);

create table public.extraction_job_attempts (
    id uuid primary key default gen_random_uuid(),

    job_id uuid not null,
    workspace_id uuid not null,

    attempt_number integer not null
        check (attempt_number > 0),

    status public.job_status not null default 'queued',

    worker_id text,
    error_message text,

    started_at timestamptz,
    completed_at timestamptz,

    created_at timestamptz not null default now(),

    unique (job_id, attempt_number),

    foreign key (job_id, workspace_id)
        references public.extraction_jobs(id, workspace_id)
        on delete cascade
);

create table public.extraction_job_logs (
    id bigint generated always as identity primary key,

    job_id uuid not null,
    workspace_id uuid not null,

    level public.log_level not null default 'info',

    message text not null,
    metadata jsonb not null default '{}'::jsonb,

    created_at timestamptz not null default now(),

    foreign key (job_id, workspace_id)
        references public.extraction_jobs(id, workspace_id)
        on delete cascade
);

create table public.datasets (
    id uuid primary key default gen_random_uuid(),

    workspace_id uuid not null
        references public.workspaces(id) on delete cascade,

    job_id uuid,

    name text not null,
    description text,

    schema_definition jsonb not null default '{}'::jsonb,

    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    unique (id, workspace_id),

    foreign key (job_id, workspace_id)
        references public.extraction_jobs(id, workspace_id)
        on delete restrict
);

create table public.dataset_records (
    id uuid primary key default gen_random_uuid(),

    dataset_id uuid not null,
    workspace_id uuid not null,

    source_url text,
    external_id text,

    fingerprint text not null,

    data jsonb not null,

    collected_at timestamptz not null default now(),
    created_at timestamptz not null default now(),

    unique (dataset_id, fingerprint),

    foreign key (dataset_id, workspace_id)
        references public.datasets(id, workspace_id)
        on delete cascade
);

create table public.audit_logs (
    id bigint generated always as identity primary key,

    organization_id uuid not null
        references public.organizations(id) on delete cascade,

    workspace_id uuid,

    actor_id uuid
        references auth.users(id) on delete set null,

    action text not null,
    resource_type text not null,
    resource_id text,

    metadata jsonb not null default '{}'::jsonb,

    created_at timestamptz not null default now(),

    foreign key (workspace_id, organization_id)
        references public.workspaces(id, organization_id)
        on delete cascade
);

create index scraper_configs_workspace_idx
    on public.scraper_configs(workspace_id);

create index extraction_jobs_workspace_status_idx
    on public.extraction_jobs(workspace_id, status);

create index extraction_jobs_queue_idx
    on public.extraction_jobs(
        priority desc,
        created_at
    )
    where status = 'queued';

create index extraction_logs_job_idx
    on public.extraction_job_logs(job_id, created_at);

create index extraction_attempts_workspace_idx
    on public.extraction_job_attempts(workspace_id);

create index datasets_workspace_idx
    on public.datasets(workspace_id);

create index dataset_records_workspace_idx
    on public.dataset_records(workspace_id);

create index dataset_records_dataset_idx
    on public.dataset_records(dataset_id, collected_at);

create index audit_logs_organization_idx
    on public.audit_logs(organization_id, created_at desc);

create trigger scraper_configs_updated_at
before update on public.scraper_configs
for each row execute function public.set_updated_at();

create trigger extraction_jobs_updated_at
before update on public.extraction_jobs
for each row execute function public.set_updated_at();

create trigger datasets_updated_at
before update on public.datasets
for each row execute function public.set_updated_at();
