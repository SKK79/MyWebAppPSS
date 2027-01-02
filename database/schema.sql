-- Run once in Supabase: SQL Editor > New query > Run
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  role text not null default 'pending'
    check (role in ('pending','admin','teacher','staff','student','parent','pta','smc','canteen'))
);
create table public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles,
  full_name text not null, grade text, section text, roll int
);
create table public.guardians (
  parent_id uuid references public.profiles on delete cascade,
  student_id uuid references public.students on delete cascade,
  primary key (parent_id, student_id)
);
create function public.my_role() returns text language sql security definer stable set search_path = ''
  as $$ select role from public.profiles where id = auth.uid() $$;
create function public.new_user() returns trigger language plpgsql security definer set search_path = ''
  as $$ begin insert into public.profiles (id) values (new.id); return new; end $$;
create trigger on_new_user after insert on auth.users for each row execute function public.new_user();

-- Row Level Security: the database itself decides who sees what
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.guardians enable row level security;
create policy "own or admin reads" on public.profiles for select to authenticated using (id = auth.uid() or public.my_role() = 'admin');
create policy "admin edits" on public.profiles for update to authenticated using (public.my_role() = 'admin');
create policy "see allowed students" on public.students for select to authenticated using (
  public.my_role() in ('admin','teacher') or user_id = auth.uid()
  or exists (select 1 from public.guardians g where g.student_id = students.id and g.parent_id = auth.uid()));
create policy "admin manages students" on public.students for all to authenticated using (public.my_role() = 'admin') with check (public.my_role() = 'admin');
create policy "own links" on public.guardians for select to authenticated using (parent_id = auth.uid() or public.my_role() = 'admin');
create policy "admin manages links" on public.guardians for all to authenticated using (public.my_role() = 'admin') with check (public.my_role() = 'admin');
