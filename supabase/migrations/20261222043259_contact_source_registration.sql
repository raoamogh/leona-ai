create or replace function public.register_contact_source(
    p_workspace_id uuid,
    p_name text,
    p_url text
)
returns public.contact_sources
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_source public.contact_sources;
begin
    if auth.uid() is null then
        raise exception 'Authentication required'
            using errcode = '42501';
    end if;

    if not private.has_workspace_permission(
        p_workspace_id,
        'sources.manage'
    ) then
        raise exception 'Permission denied'
            using errcode = '42501';
    end if;

    if p_name is null
        or char_length(btrim(p_name)) not between 1 and 200
    then
        raise exception 'Invalid source name'
            using errcode = '22023';
    end if;

    if p_url is null
        or char_length(p_url) not between 1 and 2048
        or p_url not like 'https://%'
    then
        raise exception 'Invalid source URL'
            using errcode = '22023';
    end if;

    insert into public.contact_sources (
        workspace_id,
        name,
        url,
        access_status,
        automated_access,
        business_contact_collection,
        created_by
    )
    values (
        p_workspace_id,
        btrim(p_name),
        p_url,
        'pending',
        false,
        false,
        auth.uid()
    )
    returning * into v_source;

    return v_source;
end;
$$;

revoke all on function public.register_contact_source(
    uuid,
    text,
    text
) from public, anon, authenticated;

grant execute on function public.register_contact_source(
    uuid,
    text,
    text
) to authenticated;
