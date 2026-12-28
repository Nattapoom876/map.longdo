create extension if not exists pgcrypto;

create table students (
  id text primary key,
  name text not null,
  pin_hash text not null,
  fails int not null default 0,
  locked_until timestamptz
);

create table attendance (
  id bigserial primary key,
  student_id text not null references students(id),
  day date not null default (now() at time zone 'Asia/Bangkok')::date,
  checked_at timestamptz not null default now(),
  lat double precision not null,
  lon double precision not null,
  accuracy_m real not null,
  distance_m real not null,
  unique (student_id, day)
);

-- ตัวอย่างนักศึกษา (เปลี่ยน PIN ก่อนใช้จริง)
insert into students (id, name, pin_hash)
values ('66001', 'ทดสอบ ระบบ', crypt('482913', gen_salt('bf')));
