-- Níveis: aulas (com questionário) → prova final (nota mínima) → projeto. Entregar o projeto
-- conclui o nível e libera o próximo.
create table level (
    id                  uuid primary key default gen_random_uuid(),
    slug                varchar(80)   not null unique,
    position            integer       not null unique,
    title               varchar(160)  not null,
    description         varchar(1000) not null,
    pass_score          numeric(3, 1) not null check (pass_score between 0 and 10),
    exam_question_count integer       not null check (exam_question_count > 0),
    created_at          timestamptz   not null default now(),
    updated_at          timestamptz   not null default now()
);

alter table mission add column level_id uuid references level (id);

-- Questões de questionário (de uma aula) ou de prova (de um nível). Uma única alternativa correta.
create table assessment_question (
    id          uuid primary key default gen_random_uuid(),
    mission_id  uuid references mission (id) on delete cascade,
    level_id    uuid references level (id) on delete cascade,
    slug        varchar(80) not null,
    position    integer     not null,
    prompt      text        not null,
    explanation text        not null,
    check ((mission_id is null) <> (level_id is null)),
    unique (mission_id, slug),
    unique (level_id, slug)
);

create table assessment_option (
    question_id uuid        not null references assessment_question (id) on delete cascade,
    option_key  varchar(10) not null,
    position    integer     not null,
    text        text        not null,
    correct     boolean     not null,
    primary key (question_id, option_key)
);

create table assessment_attempt (
    id           uuid primary key,
    user_id      uuid        not null references app_user (id) on delete cascade,
    kind         varchar(10) not null check (kind in ('QUIZ', 'EXAM')),
    mission_id   uuid references mission (id),
    level_id     uuid references level (id),
    -- Questões sorteadas para esta tentativa, na ordem exibida.
    question_ids uuid[]      not null,
    score        numeric(4, 1),
    passed       boolean,
    started_at   timestamptz not null default now(),
    submitted_at timestamptz,
    check ((mission_id is null) <> (level_id is null))
);

create index ix_attempt_user_mission on assessment_attempt (user_id, mission_id, started_at);
create index ix_attempt_user_level on assessment_attempt (user_id, level_id, started_at);

create table assessment_answer (
    attempt_id  uuid        not null references assessment_attempt (id) on delete cascade,
    question_id uuid        not null references assessment_question (id),
    option_key  varchar(10) not null,
    correct     boolean     not null,
    primary key (attempt_id, question_id)
);

create table project (
    id         uuid primary key default gen_random_uuid(),
    level_id   uuid         not null unique references level (id) on delete cascade,
    slug       varchar(80)  not null unique,
    title      varchar(160) not null,
    brief      text         not null,
    created_at timestamptz  not null default now(),
    updated_at timestamptz  not null default now()
);

create table project_requirement (
    project_id uuid    not null references project (id) on delete cascade,
    position   integer not null,
    text       text    not null,
    primary key (project_id, position)
);

create table project_question (
    project_id uuid    not null references project (id) on delete cascade,
    position   integer not null,
    text       text    not null,
    primary key (project_id, position)
);

-- Entrega: todos os requisitos confirmados, link do repositório e reflexão escrita.
create table project_submission (
    id           uuid primary key,
    user_id      uuid          not null references app_user (id) on delete cascade,
    project_id   uuid          not null references project (id),
    repo_url     varchar(500)  not null,
    submitted_at timestamptz   not null default now(),
    unique (user_id, project_id)
);

create table project_submission_answer (
    submission_id uuid    not null references project_submission (id) on delete cascade,
    position      integer not null,
    answer        text    not null,
    primary key (submission_id, position)
);
