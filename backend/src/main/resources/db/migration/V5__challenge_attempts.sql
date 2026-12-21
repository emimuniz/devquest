-- Estado privado de cada usuário em cada desafio: dicas reveladas, acerto e solução revelada.
create table user_challenge (
    user_id              uuid        not null references app_user (id) on delete cascade,
    challenge_id         uuid        not null references challenge (id) on delete cascade,
    hints_revealed       integer     not null default 0 check (hints_revealed >= 0),
    solved_at            timestamptz,
    solution_revealed_at timestamptz,
    created_at           timestamptz not null default now(),
    updated_at           timestamptz not null default now(),
    primary key (user_id, challenge_id)
);

-- Histórico de respostas (só inserção). É a evidência usada pela revisão espaçada (entrega 2.4).
create table challenge_attempt (
    id              uuid primary key,
    user_id         uuid        not null references app_user (id) on delete cascade,
    challenge_id    uuid        not null references challenge (id),
    mission_version integer     not null,
    selected_option varchar(10) not null,
    correct         boolean     not null,
    hints_used      integer     not null,
    -- Resposta dada depois de ver a solução: registrada, mas não conta como evidência de domínio.
    after_solution  boolean     not null,
    created_at      timestamptz not null default now()
);

create index ix_challenge_attempt_user on challenge_attempt (user_id, challenge_id, created_at);
