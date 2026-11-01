-- Fontes, etapas didáticas e desafios. Esse conteúdo é escrito em YAML (src/main/resources/content)
-- e gravado pelo importador; as tabelas não são editadas manualmente.

create table source (
    id                uuid primary key default gen_random_uuid(),
    slug              varchar(100)  not null unique,
    title             varchar(300)  not null,
    author            varchar(200),
    url               varchar(1000) not null,
    source_type       varchar(30)   not null check (source_type in
                          ('OFFICIAL_DOCS', 'ARTICLE', 'X_POST', 'REPOSITORY', 'BOOK', 'RESEARCH')),
    published_on      date,
    accessed_on       date          not null,
    summary           varchar(2000) not null,
    validation_status varchar(20)   not null check (validation_status in ('UNVERIFIED', 'VERIFIED', 'DISPUTED')),
    created_at        timestamptz   not null default now(),
    updated_at        timestamptz   not null default now()
);

create table concept_source (
    concept_id uuid not null references learning_concept (id) on delete cascade,
    source_id  uuid not null references source (id),
    primary key (concept_id, source_id)
);

alter table mission add column content_hash varchar(64);

-- Lista de referências exibida na missão.
create table mission_source (
    mission_id uuid    not null references mission (id) on delete cascade,
    source_id  uuid    not null references source (id),
    position   integer not null,
    primary key (mission_id, source_id)
);

create table challenge (
    id                  uuid primary key default gen_random_uuid(),
    mission_id          uuid         not null references mission (id) on delete cascade,
    slug                varchar(80)  not null,
    format              varchar(30)  not null check (format in
                            ('CONCEPT', 'CODE_OUTPUT', 'SQL_ANALYSIS', 'LOG_READING', 'BUG_HUNT', 'ARCHITECTURE_DECISION')),
    difficulty          varchar(20)  not null check (difficulty in ('EASY', 'MEDIUM', 'HARD')),
    objective           varchar(500) not null,
    prompt              text         not null,
    evaluation_criteria text         not null,
    solution            text         not null,
    common_mistakes     text         not null,
    created_at          timestamptz  not null default now(),
    updated_at          timestamptz  not null default now(),
    unique (mission_id, slug)
);

-- Cada alternativa traz sua própria explicação: o feedback diz por que ela está certa ou errada.
create table challenge_option (
    challenge_id uuid        not null references challenge (id) on delete cascade,
    option_key   varchar(10) not null,
    position     integer     not null,
    text         text        not null,
    correct      boolean     not null,
    explanation  text        not null,
    primary key (challenge_id, option_key)
);

create table challenge_hint (
    challenge_id uuid    not null references challenge (id) on delete cascade,
    position     integer not null,
    text         text    not null,
    primary key (challenge_id, position)
);

create table mission_step (
    id           uuid primary key default gen_random_uuid(),
    mission_id   uuid         not null references mission (id) on delete cascade,
    position     integer      not null,
    kind         varchar(20)  not null check (kind in
                     ('CURIOSITY', 'EXPLANATION', 'INTERNALS', 'EXPERIMENT', 'CHALLENGE', 'FEEDBACK', 'SUMMARY')),
    title        varchar(160) not null,
    body         text         not null,
    -- Natureza do conteúdo: fato documentado, interpretação, opinião ou exemplo fictício.
    claim_kind   varchar(20)  not null check (claim_kind in ('FACT', 'INTERPRETATION', 'OPINION', 'HYPOTHETICAL')),
    challenge_id uuid references challenge (id),
    unique (mission_id, position)
);

create table mission_step_source (
    step_id   uuid not null references mission_step (id) on delete cascade,
    source_id uuid not null references source (id),
    primary key (step_id, source_id)
);
