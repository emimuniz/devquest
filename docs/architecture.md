# Arquitetura

## Visão geral

```
React SPA ──/api (mesma origem: proxy do Vite em dev, nginx em contêiner)──▶ Spring Boot ──▶ PostgreSQL
                                                                               └─ (Fase 3) LlmClient ─▶ Fake | Anthropic
```

Monólito modular ([ADR 0001](adr/0001-monolito-modular.md)). Cada módulo do backend segue
`domain/` (entidades e regras), `application/` (casos de uso, transações), `infrastructure/`
(repositórios, integrações) e `web/` (controllers e DTOs).

| Módulo | Responsabilidade | Status |
|---|---|---|
| `identity` | Usuário, perfil, preferências, autenticação | Pronto |
| `catalog` | Trilhas, conceitos, pré-requisitos, fontes | Pronto |
| `content` | Leitura, validação e importação do conteúdo em YAML | Pronto |
| `learning` | Missões, etapas, desafios, progresso do usuário (tentativas na 2.3) | Conteúdo e início de missão; player na 2.2 |
| `today` | Composição da tela "Hoje" | Pronto (missão + progresso) |
| `review` | Evidências de domínio e revisão espaçada | Entrega 2.4 |
| `pairing` | Dupla, convites, sessões colaborativas | Fase 4 |
| `progress` | XP, níveis, conquistas, projetos | Fase 5 |
| `tutor` | Prompts versionados, geração e validação via LLM | Fase 3 |
| `shared` | Segurança, tratamento de erros | Pronto |

Dependências permitidas: `today → learning, identity`; `learning → catalog`; `content → catalog, learning`
(apenas enums de domínio; grava via SQL). Módulos referenciam
usuários apenas por `user_id` (sem relacionamento JPA cruzando `identity`).

## Modelo de dados

Implementado (migrations em `backend/src/main/resources/db/migration`):

- `app_user` (e-mail único case-insensitive, hash de senha, papel, `deleted_at`)
- `user_profile` (nome, nível, linguagem, minutos/dia, objetivos) — 1:1 com `app_user`, `on delete cascade`
- `learning_track`, `learning_concept`, `concept_prerequisite` (`REQUIRED` | `RECOMMENDED`)
- `mission` (conteúdo versionado: `version`, `status` DRAFT/PUBLISHED/ARCHIVED)
- `user_mission` (progresso privado; guarda `mission_version`; único por usuário+missão)
- `source`, `concept_source`, `mission_source`, `mission_step_source` — fontes com metadados, data de consulta e status de validação
- `mission_step` (kind: CURIOSITY, EXPLANATION, INTERNALS, EXPERIMENT, CHALLENGE, FEEDBACK, SUMMARY; `claim_kind`: FACT, INTERPRETATION, OPINION, HYPOTHETICAL)
- `challenge`, `challenge_option` (cada alternativa com explicação), `challenge_hint` (dicas em ordem)

Planejado (próximas entregas):

- `challenge_attempt` (append-only: resposta, veredito, dicas usadas, feedback, `evidence_type`)
- `user_concept_progress` (contadores por evidência: RECALL, EXPLANATION, APPLICATION, TRANSFER)
- `review_schedule` (`due_at`, intervalo, facilidade, `reason` legível)
- `xp_event` (livro-razão com `unique(user_id, source_type, source_id)` contra farming)
- `achievement`, `user_achievement`, `project`, `project_milestone`
- `learning_pair`, `pair_member`, `pair_invitation` (token com hash), `pair_session`, `pair_submission`
- `ai_generation`, `llm_usage`

## Fluxos principais

1. Cadastro → sessão criada → a pessoa chega à Escola Técnica (jogo).
2. Profª Helena (ou o botão "Aula de hoje") → **Começar aula** → `user_mission` IN_PROGRESS → caderno da aula.
3. Caderno: etapas → desafios com dicas e "não sei" → conclusão → próxima aula recomendada. (2.4: revisão agendada.)
4. (Fase 4) Convite → dupla → duelo com respostas ocultas até ambos enviarem.

## Recomendação da missão do dia (versão atual)

1. A missão em andamento atualizada mais recentemente; senão
2. a primeira missão publicada não concluída, na ordem trilha → conceito → missão.

Pré-requisitos, revisões vencidas e preferências entram na entrega 2.4.
