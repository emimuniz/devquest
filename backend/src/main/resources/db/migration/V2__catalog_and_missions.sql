create table learning_track (
    id          uuid primary key default gen_random_uuid(),
    slug        varchar(80)  not null unique,
    title       varchar(120) not null,
    description varchar(1000) not null,
    position    integer      not null,
    created_at  timestamptz  not null default now(),
    updated_at  timestamptz  not null default now()
);

create table learning_concept (
    id         uuid primary key default gen_random_uuid(),
    track_id   uuid         not null references learning_track (id),
    slug       varchar(80)  not null,
    title      varchar(120) not null,
    summary    varchar(1000) not null,
    position   integer      not null,
    created_at timestamptz  not null default now(),
    updated_at timestamptz  not null default now(),
    unique (track_id, slug)
);

-- REQUIRED bloqueia a recomendação; RECOMMENDED apenas sugere revisão antes (caminhos alternativos).
create table concept_prerequisite (
    concept_id      uuid        not null references learning_concept (id) on delete cascade,
    prerequisite_id uuid        not null references learning_concept (id) on delete cascade,
    strength        varchar(20) not null check (strength in ('REQUIRED', 'RECOMMENDED')),
    primary key (concept_id, prerequisite_id),
    check (concept_id <> prerequisite_id)
);

create table mission (
    id                uuid primary key default gen_random_uuid(),
    concept_id        uuid         not null references learning_concept (id),
    slug              varchar(80)  not null,
    title             varchar(160) not null,
    objective         varchar(500) not null,
    estimated_minutes integer      not null check (estimated_minutes between 1 and 240),
    difficulty        varchar(20)  not null check (difficulty in ('EASY', 'MEDIUM', 'HARD')),
    position          integer      not null,
    version           integer      not null default 1,
    status            varchar(20)  not null default 'DRAFT' check (status in ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    created_at        timestamptz  not null default now(),
    updated_at        timestamptz  not null default now(),
    unique (concept_id, slug)
);

create table user_mission (
    id              uuid primary key,
    user_id         uuid        not null references app_user (id) on delete cascade,
    mission_id      uuid        not null references mission (id),
    mission_version integer     not null,
    status          varchar(20) not null check (status in ('IN_PROGRESS', 'COMPLETED')),
    current_step    integer     not null default 0,
    started_at      timestamptz not null default now(),
    completed_at    timestamptz,
    updated_at      timestamptz not null default now(),
    unique (user_id, mission_id)
);

create index ix_user_mission_user_status on user_mission (user_id, status, updated_at desc);
