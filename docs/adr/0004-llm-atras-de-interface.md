# 0004 — LLM atrás de uma interface

**Status:** aceita (2026-11-01); implementação na Fase 3

**Decisão:** porta `LlmClient` com adaptadores `FakeLlmClient` (testes e desenvolvimento) e Anthropic.
Prompts versionados em `resources/prompts/<tipo>/vN.md`; saídas em JSON validadas com Bean Validation
antes de qualquer uso. Conteúdo de fontes externas vai delimitado como dado não confiável. A IA só
pode citar fontes já cadastradas (por id). Cota diária por usuário em `llm_usage`, timeouts e retry curto.

**Consequências:** nenhuma funcionalidade curada depende da LLM estar disponível; a chave fica só no backend.
