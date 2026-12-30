-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  full_name text NOT NULL DEFAULT ''::text,
  role text NOT NULL DEFAULT 'parent'::text,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.students (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  full_name text NOT NULL,
  grade smallint NOT NULL,
  parent_id uuid,
  CONSTRAINT students_pkey PRIMARY KEY (id),
  CONSTRAINT students_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.enrolments (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  student_id bigint NOT NULL,
  teacher_id uuid NOT NULL DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  hourly_price numeric NOT NULL,
  CONSTRAINT enrolments_pkey PRIMARY KEY (id),
  CONSTRAINT enrolments_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id),
  CONSTRAINT enrolments_teacher_id_fkey FOREIGN KEY (teacher_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.lessons (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  enrolment_id bigint NOT NULL,
  starts_at timestamp with time zone NOT NULL,
  ends_at timestamp with time zone NOT NULL,
  location text NOT NULL DEFAULT 'home'::text,
  status text NOT NULL DEFAULT 'scheduled'::text,
  makeup_for bigint,
  CONSTRAINT lessons_pkey PRIMARY KEY (id),
  CONSTRAINT lessons_enrolment_id_fkey FOREIGN KEY (enrolment_id) REFERENCES public.enrolments(id),
  CONSTRAINT lessons_makeup_for_fkey FOREIGN KEY (makeup_for) REFERENCES public.lessons(id)
);
CREATE TABLE public.lesson_records (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  lesson_id bigint NOT NULL UNIQUE,
  attendance text NOT NULL DEFAULT 'on_time'::text,
  topic text NOT NULL,
  homework text,
  homework_done boolean NOT NULL DEFAULT false,
  notes text,
  CONSTRAINT lesson_records_pkey PRIMARY KEY (id),
  CONSTRAINT lesson_records_lesson_id_fkey FOREIGN KEY (lesson_id) REFERENCES public.lessons(id)
);
CREATE TABLE public.tests (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  student_id bigint NOT NULL,
  subject text NOT NULL,
  title text NOT NULL,
  mark numeric NOT NULL,
  max_mark numeric NOT NULL DEFAULT '100'::numeric,
  taken_on date NOT NULL,
  CONSTRAINT tests_pkey PRIMARY KEY (id),
  CONSTRAINT tests_student_id_fkey FOREIGN KEY (student_id) REFERENCES public.students(id)
);
CREATE TABLE public.payments (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  parent_id uuid NOT NULL DEFAULT gen_random_uuid(),
  amount numeric NOT NULL,
  paid_on date NOT NULL DEFAULT now(),
  month text NOT NULL,
  note text,
  CONSTRAINT payments_pkey PRIMARY KEY (id),
  CONSTRAINT payments_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.profiles(id)
);