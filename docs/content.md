# Guia de autoria de conteúdo

O conteúdo fica em `backend/src/main/resources/content/`:

```
catalog.yaml                       trilhas e conceitos (com pré-requisitos e fontes do conceito)
levels.yaml                        níveis: banco de questões da prova final e projeto
sources.yaml                       todas as fontes citáveis
missions/<trilha>/<missao>.yaml    uma missão por arquivo
```

Na subida, o backend lê, valida e importa tudo. **Se algo estiver inválido, a aplicação não sobe** e o
log lista cada problema com arquivo e item. Os testes fazem a mesma validação, então o CI barra conteúdo
inválido.

## Missão

```yaml
slug: minha-missao              # estável; renomear cria outra missão
concept: indices-btree          # slug de catalog.yaml
title: ...
objective: ...                  # o que a pessoa consegue fazer ao final
estimatedMinutes: 20
difficulty: EASY | MEDIUM | HARD
position: 1                     # ordem dentro do conceito
status: DRAFT | PUBLISHED | ARCHIVED
references: [pg-indexes-intro]  # fontes exibidas na missão (slugs de sources.yaml)
steps: [...]
challenges: [...]
```

### Etapas

Todas as etapas aparecem nesta ordem; um tipo pode se repetir (por exemplo, dois `CHALLENGE`):
`CURIOSITY → EXPLANATION → INTERNALS → EXPERIMENT → CHALLENGE → FEEDBACK → SUMMARY`.

```yaml
- kind: EXPLANATION
  title: ...
  claim: FACT | INTERPRETATION | OPINION | HYPOTHETICAL
  sources: [pg-indexes-intro]   # obrigatório quando claim = FACT; precisa estar em references
  challenge: slug               # obrigatório em EXPERIMENT e CHALLENGE, proibido nas outras
  body: |                       # Markdown
    ...
```

Use `claim` para separar o que é **fato documentado** do que é **interpretação**, **opinião** ou
**cenário fictício**. Marque números ilustrativos como tal no texto.

### Desafios

```yaml
- slug: ...
  format: CONCEPT | CODE_OUTPUT | SQL_ANALYSIS | LOG_READING | BUG_HUNT | ARCHITECTURE_DECISION
  difficulty: EASY | MEDIUM | HARD
  objective: ...
  prompt: |        # enunciado em Markdown
  criteria: |      # o que demonstra compreensão
  hints: [...]     # da mais sutil para a mais direta
  options:         # ao menos 2, ao menos 1 correta; toda alternativa explica por que está certa ou errada
    - { key: a, text: ..., correct: false, explanation: ... }
  solution: |      # solução comentada
  commonMistakes: |
```

Cada desafio é usado por exatamente uma etapa. Prefira perguntas de aplicação e transferência a
perguntas de memorização. Quando mais de uma resposta for tecnicamente válida, reformule (por exemplo,
"qual **não** resolve?") para não marcar como errada uma resposta correta.

## Questionário (fim de toda aula)

```yaml
level: nivel-1-primeiros-passos   # nível da aula
quiz:                             # aula publicada: ao menos 3 questões
  - slug: ...
    prompt: ...
    explanation: ...              # aparece na correção
    options:                      # exatamente uma correta
      - { key: a, text: ..., correct: true }
```

## Níveis (levels.yaml)

Cada nível tem `passScore` (nota mínima da prova, de 0 a 10), `examQuestionCount` (questões sorteadas
por prova), `exam` (banco de questões, no mínimo `examQuestionCount`; mais questões deixam as novas
tentativas mais variadas) e `project` (`brief`, `requirements` e perguntas de `reflection`).

Sequência: aulas (questionário entregue para concluir) → prova final (aprovação com `passScore`,
pode refazer) → projeto (checklist completo, link do repositório e reflexão com ao menos 40
caracteres por resposta) → próximo nível.

## Fontes

```yaml
- slug: pg-indexes-intro
  type: OFFICIAL_DOCS | ARTICLE | X_POST | REPOSITORY | BOOK | RESEARCH
  title: ...
  author: ...
  url: https://...          # prefira URLs versionadas (ex.: /docs/18/) para não mudarem de conteúdo
  publishedOn: 2026-01-31   # opcional
  accessedOn: 2026-11-01    # quando alguém conferiu
  validation: VERIFIED | UNVERIFIED | DISPUTED
  summary: ...              # o que a fonte sustenta
```

Uma missão `PUBLISHED` só pode citar fontes `VERIFIED`. **Verificar** significa abrir a página e
confirmar que ela sustenta as afirmações que a citam. Nunca invente URLs, autores ou citações.

## Versionamento

O importador guarda o hash de cada arquivo de missão. Quando o arquivo muda, a missão ganha uma nova
`version` e as etapas são regravadas. Desafios mantêm o id (atualizados pelo slug). Missões removidas
dos arquivos são **arquivadas**, nunca apagadas.
