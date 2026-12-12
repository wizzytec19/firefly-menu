-- Run in Supabase SQL editor. Then: Auth > Users > add your manager; Auth > Providers > disable "Allow new users to sign up".
create extension if not exists pgcrypto;
create table menu_categories(id uuid primary key default gen_random_uuid(),name text not null check(length(trim(name))>0),slug text not null unique,note text,display_order int not null default 0,is_active boolean not null default true,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table menu_items(id uuid primary key default gen_random_uuid(),category_id uuid not null references menu_categories(id) on delete restrict,name text not null check(length(trim(name))>0),description text,price numeric(10,2) not null check(price>=0),image_url text,is_available boolean not null default true,is_featured boolean not null default false,display_order int not null default 0,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index on menu_items(category_id,display_order);
create index on menu_categories(display_order);
create table admin_users(user_id uuid primary key references auth.users(id) on delete cascade);
create function is_admin() returns boolean language sql security definer stable set search_path=public as $$select exists(select 1 from admin_users where user_id=auth.uid())$$;
revoke execute on function is_admin() from public;
grant execute on function is_admin() to anon, authenticated;
create function touch() returns trigger language plpgsql set search_path=public as $$begin new.updated_at=now();return new;end$$;
create trigger t_cat before update on menu_categories for each row execute function touch();
create trigger t_item before update on menu_items for each row execute function touch();
alter table menu_categories enable row level security;
alter table menu_items enable row level security;
alter table admin_users enable row level security; -- no policies: unreadable from the client
create policy "read cats" on menu_categories for select using(is_active or is_admin());
create policy "admin cats" on menu_categories for all to authenticated using(is_admin()) with check(is_admin());
create policy "read items" on menu_items for select using(is_admin() or exists(select 1 from menu_categories c where c.id=category_id and c.is_active));
create policy "admin items" on menu_items for all to authenticated using(is_admin()) with check(is_admin());
insert into storage.buckets(id,name,public) values('menu-images','menu-images',true) on conflict do nothing;
create policy "read images" on storage.objects for select using(bucket_id='menu-images');
create policy "admin images" on storage.objects for all to authenticated using(bucket_id='menu-images' and is_admin()) with check(bucket_id='menu-images' and is_admin());
-- After creating your manager user, authorise them:
-- insert into admin_users select id from auth.users where email='manager@fireflycafe.com';
