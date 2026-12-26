-- Migration 000012: Secure owner/admin account role on profiles.
--
-- Adds a role column ('student' | 'admin') to public.profiles and prevents
-- authenticated clients from self-promoting or tampering with their role.
-- Promotion to 'admin' must happen through the Supabase Dashboard (Table Editor
-- or SQL Editor as postgres/supabase_admin) or via service_role.

alter table public.profiles
  add column if not exists role text not null default 'student'
  check (role in ('student', 'admin'));

create index if not exists idx_profiles_role on public.profiles (role);

create or replace function public.prevent_client_role_escalation()
returns trigger
language plpgsql
as $$
declare
  jwt_role text := coalesce(auth.role(), '');
begin
  if tg_op = 'INSERT' then
    if current_user not in ('postgres', 'supabase_admin') and jwt_role <> 'service_role' then
      new.role := 'student';
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if new.role is distinct from old.role then
      if current_user not in ('postgres', 'supabase_admin') and jwt_role <> 'service_role' then
        raise exception 'Only database administrators may change account roles.'
          using errcode = '42501';
      end if;
    end if;
    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_client_role_escalation on public.profiles;

create trigger trg_prevent_client_role_escalation
  before insert or update on public.profiles
  for each row
  execute function public.prevent_client_role_escalation();
