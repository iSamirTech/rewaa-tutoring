create function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
    select role from public.profiles where id = auth.uid();
$$;

grant select, insert, update, delete 
on all tables in schema public to authenticated;

create policy "Read allowed profiles" on public.profiles
for select to authenticated
using (
    id = auth.uid()
    or role = 'teacher'
    or public.get_my_role() = 'admin'
);

create policy "Admin manages profiles" on public.profiles
for all to authenticated 
using (
    public.get_my_role() = 'admin'
) with check (
    public.get_my_role() = 'admin'
);

create policy "Admin manages payments" on public.payments
for all to authenticated
using (
    public.get_my_role() = 'admin'
) with check (
    public.get_my_role() = 'admin'
);

create policy "Admin manages students" on public.students
for all to authenticated
using (
    public.get_my_role() = 'admin'
) with check (
    public.get_my_role() = 'admin'
);

create policy "Admin manages enrolments" on public.enrolments
for all to authenticated
using (
    public.get_my_role() = 'admin'
) with check (
    public.get_my_role() = 'admin'
);

create policy "Admin manages lessons" on public.lessons
for all to authenticated
using (
    public.get_my_role() = 'admin'
) with check (
    public.get_my_role() = 'admin'
);

create policy "Admin manages lesson records" on public.lesson_records
for all to authenticated
using (
    public.get_my_role() = 'admin'
) with check (
    public.get_my_role() = 'admin'
);

create policy "Admin manages tests" on public.tests
for all to authenticated
using (
    public.get_my_role() = 'admin'
) with check (
    public.get_my_role() = 'admin'
);

select tablename, policyname from pg_policies
where schemaname = 'public';