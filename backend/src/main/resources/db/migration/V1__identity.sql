create table app_user (
    id            uuid primary key,
    email         varchar(254) not null,
    password_hash varchar(100) not null,
    role          varchar(20)  not null default 'USER' check (role in ('USER', 'ADMIN')),
    created_at    timestamptz  not null default now(),
    updated_at    timestamptz  not null default now(),
    deleted_at    timestamptz
);

-- E-mails são normalizados para minúsculas na aplicação; o índice garante unicidade mesmo assim.
create unique index ux_app_user_email on app_user (lower(email));

create table user_profile (
    user_id            uuid primary key references app_user (id) on delete cascade,
    display_name       varchar(80)  not null,
    technical_level    varchar(20)  not null check (technical_level in ('BEGINNER', 'JUNIOR', 'MID', 'SENIOR')),
    preferred_language varchar(20)  not null,
    daily_minutes      integer      not null default 20 check (daily_minutes between 5 and 180),
    goals              varchar(500),
    created_at         timestamptz  not null default now(),
    updated_at         timestamptz  not null default now()
);
