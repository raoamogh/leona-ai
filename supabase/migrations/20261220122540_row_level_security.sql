create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_org_member(
    target_org uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.organization_members
        where organization_id = target_org
          and user_id = (select auth.uid())
    );
$$;

create or replace function private.is_org_admin(
    target_org uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.organization_members
        where organization_id = target_org
          and user_id = (select auth.uid())
          and role in ('owner', 'admin')
    );
$$;

create or replace function private.can_access_workspace(
    target_workspace uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.workspaces w
        join public.organization_members om
          on om.organization_id = w.organization_id
        where w.id = target_workspace
          and om.user_id = (select auth.uid())
          and (
              om.role in ('owner', 'admin')
              or exists (
                  select 1
                  from public.workspace_members wm
                  where wm.workspace_id = w.id
                    and wm.user_id = om.user_id
              )
          )
    );
$$;

create or replace function private.has_workspace_permission(
    target_workspace uuid,
    target_permission text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.workspaces w
        join public.organization_members om
          on om.organization_id = w.organization_id

        left join public.workspace_members wm
          on wm.workspace_id = w.id
          and wm.user_id = om.user_id

        left join public.workspace_member_permissions p
          on p.workspace_id = w.id
          and p.user_id = om.user_id
          and p.permission_key = target_permission

        where w.id = target_workspace
          and om.user_id = (select auth.uid())

          and exists (
              select 1
              from public.permissions
              where key = target_permission
          )

          and (
              om.role in ('owner', 'admin')
              or (
                  wm.user_id is not null
                  and coalesce(
                      p.granted,
                      case
                          when wm.role = 'admin' then true
                          when wm.role = 'editor' then
                              target_permission in (
                                  'workspace.read',
                                  'research.read',
                                  'research.execute',
                                  'scrapers.read',
                                  'scrapers.execute',
                                  'datasets.read',
                                  'content.read',
                                  'content.create',
                                  'analytics.read'
                              )
                          when wm.role = 'viewer' then
                              target_permission in (
                                  'workspace.read',
                                  'research.read',
                                  'scrapers.read',
                                  'datasets.read',
                                  'content.read',
                                  'analytics.read'
                              )
                          else false
                      end
                  )
              )
          )
    );
$$;

revoke all on all functions in schema private
    from public, anon, authenticated;

grant execute on function private.is_org_member(uuid)
    to authenticated;

grant execute on function private.is_org_admin(uuid)
    to authenticated;

grant execute on function private.can_access_workspace(uuid)
    to authenticated;

grant execute on function private.has_workspace_permission(uuid, text)
    to authenticated;


alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.permissions enable row level security;
alter table public.workspace_member_permissions enable row level security;
alter table public.source_connectors enable row level security;
alter table public.scraper_configs enable row level security;
alter table public.extraction_jobs enable row level security;
alter table public.extraction_job_attempts enable row level security;
alter table public.extraction_job_logs enable row level security;
alter table public.datasets enable row level security;
alter table public.dataset_records enable row level security;
alter table public.audit_logs enable row level security;


create policy profiles_select
on public.profiles
for select to authenticated
using (id = (select auth.uid()));

create policy profiles_update
on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));


create policy organizations_select
on public.organizations
for select to authenticated
using (private.is_org_member(id));


create policy organization_members_select
on public.organization_members
for select to authenticated
using (
    user_id = (select auth.uid())
    or private.is_org_admin(organization_id)
);


create policy workspaces_select
on public.workspaces
for select to authenticated
using (private.can_access_workspace(id));


create policy workspace_members_select
on public.workspace_members
for select to authenticated
using (
    user_id = (select auth.uid())
    or private.has_workspace_permission(
        workspace_id,
        'team.manage'
    )
);


create policy permissions_select
on public.permissions
for select to authenticated
using (true);


create policy member_permissions_select
on public.workspace_member_permissions
for select to authenticated
using (
    user_id = (select auth.uid())
    or private.has_workspace_permission(
        workspace_id,
        'team.manage'
    )
);


create policy source_connectors_select
on public.source_connectors
for select to authenticated
using (true);


create policy scraper_configs_select
on public.scraper_configs
for select to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'scrapers.read'
    )
);


create policy extraction_jobs_select
on public.extraction_jobs
for select to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'scrapers.read'
    )
);


create policy extraction_attempts_select
on public.extraction_job_attempts
for select to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'scrapers.read'
    )
);


create policy extraction_logs_select
on public.extraction_job_logs
for select to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'scrapers.read'
    )
);


create policy datasets_select
on public.datasets
for select to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'datasets.read'
    )
);


create policy dataset_records_select
on public.dataset_records
for select to authenticated
using (
    private.has_workspace_permission(
        workspace_id,
        'datasets.read'
    )
);


create policy audit_logs_select
on public.audit_logs
for select to authenticated
using (
    private.is_org_admin(organization_id)
);


revoke all on table
    public.profiles,
    public.organizations,
    public.organization_members,
    public.workspaces,
    public.workspace_members,
    public.permissions,
    public.workspace_member_permissions,
    public.source_connectors,
    public.scraper_configs,
    public.extraction_jobs,
    public.extraction_job_attempts,
    public.extraction_job_logs,
    public.datasets,
    public.dataset_records,
    public.audit_logs
from anon, authenticated;


grant select on table
    public.profiles,
    public.organizations,
    public.organization_members,
    public.workspaces,
    public.workspace_members,
    public.permissions,
    public.workspace_member_permissions,
    public.source_connectors,
    public.scraper_configs,
    public.extraction_jobs,
    public.extraction_job_attempts,
    public.extraction_job_logs,
    public.datasets,
    public.dataset_records,
    public.audit_logs
to authenticated;

grant update (full_name, avatar_url)
on public.profiles
to authenticated;
