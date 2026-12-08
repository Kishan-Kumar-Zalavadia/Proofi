create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text unique,
 display_name text not null default 'New member', headline text, bio text, avatar_path text,
 slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and slug not in ('dashboard','sign-in','sign-up','forgot-password','update-password','auth','privacy','terms','feedback','api','_next','icon','opengraph-image','twitter-image')), default_theme text not null default 'light' check (default_theme in ('light','dark')),
 public_grouping text not null default 'domain' check (public_grouping in ('domain','issuer')),
 profile_views bigint not null default 0 check(profile_views >= 0), is_admin boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.custom_domains (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade, name text not null, normalized_name text generated always as (lower(trim(name))) stored, created_at timestamptz not null default now(), unique(user_id,normalized_name));
create table if not exists public.custom_organizations (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade, name text not null, normalized_name text generated always as (lower(trim(name))) stored, created_at timestamptz not null default now(), unique(user_id,normalized_name));
create table if not exists public.certificates (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
 title text not null, issuer text not null, issued_at date, expires_at date, domain_id uuid references custom_domains(id) on delete set null, domain_label text not null default '', credential_id text, credential_url text check(credential_url is null or credential_url ~* '^https://'), description text,
 original_file_path text, preview_file_path text, visibility text not null default 'private' check(visibility in ('public','private')), featured boolean not null default false,
 verification_status text not null default 'self_reported' check(verification_status = 'self_reported'), source text not null default 'manual', sort_order integer not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check(expires_at is null or issued_at is null or expires_at >= issued_at)
);
create table if not exists public.badges (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade,
 title text not null, issuing_organization text not null, description text, issued_at date, expires_at date, credential_id text, credential_url text check(credential_url is null or credential_url ~* '^https://'),
 image_path text, domain_id uuid references custom_domains(id) on delete set null, domain_label text, visibility text not null default 'private' check(visibility in ('public','private')),
 featured boolean not null default false, source_provider text not null default 'manual', provider_item_id text, sort_order integer not null default 0,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(user_id,source_provider,provider_item_id)
);
create table if not exists public.feedback (
 id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id) on delete set null, type text not null check(type in ('general','feature','bug')),
 name text, email text, message text not null check(length(message) between 5 and 5000), metadata jsonb not null default '{}', attachment_path text,
 priority text not null default 'low' check(priority in ('low','medium','high')), status text not null default 'open' check(status in ('open','in_progress','resolved')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.import_jobs (id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles(id) on delete cascade, provider text not null, input_identifier text not null, status text not null, result_count integer not null default 0, error_code text, created_at timestamptz not null default now(), completed_at timestamptz);
create index if not exists certificates_owner_order on certificates(user_id,sort_order,created_at desc);
create index if not exists certificates_public on certificates(user_id,visibility) where visibility='public';
create index if not exists badges_owner_order on badges(user_id,sort_order,created_at desc);
create index if not exists badges_public on badges(user_id,visibility) where visibility='public';
create index if not exists profiles_slug on profiles(slug);

create or replace function public.slugify(input text) returns text language sql immutable as $$ select trim(both '-' from regexp_replace(lower(coalesce(input,'')), '[^a-z0-9]+', '-', 'g')) $$;
create or replace function public.create_profile_for_user() returns trigger language plpgsql security definer set search_path=public as $$
declare base_slug text; chosen_slug text; n integer := 1;
begin
 base_slug := coalesce(nullif(public.slugify(new.raw_user_meta_data->>'full_name'),''),'member'); if base_slug in ('dashboard','sign-in','sign-up','forgot-password','update-password','auth','privacy','terms','feedback','api','_next','icon','opengraph-image','twitter-image') then base_slug:=base_slug||'-profile'; end if; chosen_slug := base_slug; perform pg_advisory_xact_lock(hashtext(base_slug)::bigint);
 while exists(select 1 from public.profiles where slug=chosen_slug) loop n:=n+1; chosen_slug:=base_slug||'-'||n::text; end loop;
 insert into public.profiles(id,email,display_name,slug) values(new.id,new.email,coalesce(nullif(new.raw_user_meta_data->>'full_name',''),'New member'),chosen_slug);
 return new;
end $$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users for each row execute procedure public.create_profile_for_user();

create or replace function public.protect_profile_system_fields() returns trigger language plpgsql as $$
declare uid uuid := auth.uid();
begin
 if uid is not null and current_user in ('anon','authenticated') and tg_op='INSERT' and (new.id is distinct from uid or new.is_admin or new.profile_views<>0) then raise exception 'System-managed profile fields cannot be set by the profile owner'; end if;
 if uid is not null and current_user in ('anon','authenticated') and tg_op='UPDATE' and (new.id is distinct from old.id or new.email is distinct from old.email or new.is_admin is distinct from old.is_admin or new.profile_views is distinct from old.profile_views) then raise exception 'System-managed profile fields cannot be changed by the profile owner'; end if;
 return new;
end $$;
drop trigger if exists protect_profile_system_fields_trigger on public.profiles;
create trigger protect_profile_system_fields_trigger before insert or update on public.profiles for each row execute procedure public.protect_profile_system_fields();

alter table profiles enable row level security; alter table certificates enable row level security; alter table badges enable row level security;
alter table custom_domains enable row level security; alter table custom_organizations enable row level security; alter table feedback enable row level security; alter table import_jobs enable row level security;
drop policy if exists profiles_owner_all on profiles;
create policy profiles_owner_all on profiles for all using(id=auth.uid()) with check(id=auth.uid());
drop policy if exists profiles_public_read on profiles;
drop policy if exists certificates_owner_all on certificates;
create policy certificates_owner_all on certificates for all using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists certificates_public_read on certificates;
create policy certificates_public_read on certificates for select to anon using(visibility='public');
drop policy if exists badges_owner_all on badges;
create policy badges_owner_all on badges for all using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists badges_public_read on badges;
create policy badges_public_read on badges for select to anon using(visibility='public');
drop policy if exists domains_owner_all on custom_domains;
create policy domains_owner_all on custom_domains for all using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists orgs_owner_all on custom_organizations;
create policy orgs_owner_all on custom_organizations for all using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists feedback_submit on feedback;
create policy feedback_submit on feedback for insert with check(user_id is null or user_id=auth.uid());
drop policy if exists feedback_owner_read on feedback;
create policy feedback_owner_read on feedback for select using(user_id=auth.uid());
drop policy if exists imports_owner_all on import_jobs;
create policy imports_owner_all on import_jobs for all using(user_id=auth.uid()) with check(user_id=auth.uid());

create or replace view public.public_profile_cards with (security_barrier=true) as select display_name,headline,bio,avatar_path,slug,default_theme,public_grouping from profiles;
grant select on public.public_profile_cards to anon, authenticated;
revoke all on public.certificates, public.badges, public.profiles from anon;
create or replace view public.public_certificate_cards with (security_barrier=true) as
 select p.slug,c.id,c.title,c.issuer,c.issued_at,c.expires_at,c.domain_label,c.credential_url,c.description,c.original_file_path,c.featured,c.sort_order,c.source
 from public.certificates c join public.profiles p on p.id=c.user_id where c.visibility='public';
create or replace view public.public_badge_cards with (security_barrier=true) as
 select p.slug,b.id,b.title,b.issuing_organization,b.description,b.issued_at,b.expires_at,b.credential_url,b.image_path,b.domain_label,b.featured,b.sort_order,b.source_provider
 from public.badges b join public.profiles p on p.id=b.user_id where b.visibility='public';
grant select on public.public_certificate_cards,public.public_badge_cards to anon,authenticated;
revoke all on public.feedback from anon;
grant insert(user_id,type,name,email,message,metadata,attachment_path) on public.feedback to anon;
revoke all on public.profiles from anon;
grant select,insert,update,delete on profiles,certificates,badges,custom_domains,custom_organizations,import_jobs to authenticated;
revoke all on public.feedback from authenticated;
grant select,insert on public.feedback to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('credential-files','credential-files',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf']),
 ('avatars','avatars',false,5242880,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;
drop policy if exists credential_storage_owner on storage.objects;
create policy credential_storage_owner on storage.objects for all to authenticated using(bucket_id in ('credential-files','avatars') and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id in ('credential-files','avatars') and (storage.foldername(name))[1]=auth.uid()::text);
create or replace function public.is_public_credential_asset(object_bucket text, object_name text) returns boolean language sql stable security definer set search_path=public as $$
 select case when object_bucket='avatars' then exists(select 1 from profiles p where p.avatar_path=object_name and split_part(object_name,'/',1)=p.id::text)
 when object_bucket='credential-files' then exists(select 1 from certificates c where c.visibility='public' and c.original_file_path=object_name and split_part(object_name,'/',1)=c.user_id::text) or exists(select 1 from badges b where b.visibility='public' and b.image_path=object_name and split_part(object_name,'/',1)=b.user_id::text)
 else false end
$$;
revoke all on function public.is_public_credential_asset(text,text) from public; grant execute on function public.is_public_credential_asset(text,text) to anon,authenticated;
drop policy if exists public_credential_storage_read on storage.objects;
create policy public_credential_storage_read on storage.objects for select to anon,authenticated using(bucket_id='credential-files' and public.is_public_credential_asset(bucket_id,name));
drop policy if exists public_badge_image_read on storage.objects;
create policy public_badge_image_read on storage.objects for select to anon,authenticated using(bucket_id='credential-files' and public.is_public_credential_asset(bucket_id,name));
drop policy if exists public_avatar_read on storage.objects;
create policy public_avatar_read on storage.objects for select to anon,authenticated using(bucket_id='avatars' and public.is_public_credential_asset(bucket_id,name));

create or replace function public.increment_profile_view(profile_slug text) returns void language sql security definer set search_path=public as $$ update profiles set profile_views=profile_views+1 where slug=profile_slug and (auth.uid() is null or id<>auth.uid()) $$;
revoke all on function public.increment_profile_view(text) from public; grant execute on function public.increment_profile_view(text) to anon,authenticated;

create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path=public,storage as $$
declare uid uuid := auth.uid();
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if exists(select 1 from storage.objects where bucket_id in ('credential-files','avatars') and (storage.foldername(name))[1]=uid::text) then raise exception 'Remove stored files through the Storage API before deleting the account'; end if;
 delete from auth.users where id=uid;
end $$;
revoke all on function public.delete_my_account() from public; grant execute on function public.delete_my_account() to authenticated;
