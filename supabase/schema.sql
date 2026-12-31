-- مكتبة المئة: مخطط قاعدة بيانات أولي لـ Supabase
create type public.book_access as enum ('public', 'members');
create type public.publication_status as enum ('pending', 'needs_changes', 'approved', 'rejected');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'reader' check (role in ('reader','author','admin')),
  membership_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  category text not null,
  description text default '',
  access public.book_access not null default 'public',
  pdf_path text,
  cover_path text,
  approved_by uuid references public.profiles(id),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.publication_requests (
  id uuid primary key default gen_random_uuid(),
  submitter_id uuid references public.profiles(id),
  title text not null,
  author text not null,
  email text not null,
  publisher text,
  category text,
  description text,
  rights_confirmed boolean not null default false,
  status public.publication_status not null default 'pending',
  admin_note text,
  created_at timestamptz not null default now()
);

create table public.reading_progress (
  user_id uuid references public.profiles(id) on delete cascade,
  book_id uuid references public.books(id) on delete cascade,
  page_number integer not null default 1 check (page_number > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create table public.bookmarks (
  user_id uuid references public.profiles(id) on delete cascade,
  book_id uuid references public.books(id) on delete cascade,
  page_number integer not null check (page_number > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, book_id, page_number)
);

alter table public.profiles enable row level security;
alter table public.books enable row level security;
alter table public.publication_requests enable row level security;
alter table public.reading_progress enable row level security;
alter table public.bookmarks enable row level security;

-- السياسات التفصيلية وصلاحيات المدير يجب إكمالها واختبارها قبل نشر الإنتاج.
-- لا تضع service_role key في الواجهة الأمامية.
