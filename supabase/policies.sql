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

create function public.is_my_child(child_id bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1 from public.students
        where id = child_id and parent_id = auth.uid()
    );
$$;

create policy "Read own students" on public.students
for select to authenticated
using (
    parent_id = auth.uid()
    or id in (select student_id from public.enrolments where teacher_id = auth.uid())
);

create policy "Read own enrolments" on public.enrolments
for select to authenticated
using (teacher_id = auth.uid() or public.is_my_child(student_id));

create policy "Read own lessons" on public.lessons
for select to authenticated
using (enrolment_id in (select id from public.enrolments));

create policy "Teacher manages own lessons" on public.lessons
for all to authenticated
using (enrolment_id in (
    select id from public.enrolments where teacher_id = auth.uid()
))
with check (enrolment_id in (
    select id from public.enrolments where teacher_id = auth.uid()
));

create policy "Teacher manages own records" on public.lesson_records
for all to authenticated
using (lesson_id in (
    select l.id from public.lessons l
    join public.enrolments e on e.id = l.enrolment_id
    where e.teacher_id = auth.uid()
))
with check (lesson_id in (
    select l.id from public.lessons l
    join public.enrolments e on e.id = l.enrolment_id
    where e.teacher_id = auth.uid()
));

create policy "Teacher manages own tests" on public.tests
for all to authenticated
using (exists (
    select 1 from public.enrolments e
    where e.student_id = tests.student_id
      and e.subject = tests.subject
      and e.teacher_id = auth.uid()
))
with check (exists (
    select 1 from public.enrolments e
    where e.student_id = tests.student_id
      and e.subject = tests.subject
      and e.teacher_id = auth.uid()
));

select tablename, policyname from pg_policies
where schemaname = 'public';