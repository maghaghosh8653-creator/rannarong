-- RannaRong WhatsApp order settings
-- Run this once in Supabase Dashboard > SQL Editor.
create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public can read order settings" on public.site_settings;
create policy "Public can read order settings"
on public.site_settings for select
to anon, authenticated
using (key in ('whatsapp_order_number','orders_enabled'));

drop policy if exists "Admins can insert order settings" on public.site_settings;
create policy "Admins can insert order settings"
on public.site_settings for insert
to authenticated
with check (public.is_admin());

drop policy if exists "Admins can update order settings" on public.site_settings;
create policy "Admins can update order settings"
on public.site_settings for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into public.site_settings (key, value)
values ('whatsapp_order_number', '919883642683'),
       ('orders_enabled', 'true')
on conflict (key) do nothing;

grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
