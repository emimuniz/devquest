# 0003 — Conteúdo curado como código

**Status:** aceita (2026-11-01); implementação na entrega 2.1

**Decisão:** missões revisadas por humanos vivem em `content/` como YAML versionado no git, com
fontes obrigatórias, e são importadas para o banco por um importador idempotente. Conteúdo gerado
por IA entra no banco como rascunho (`ai_generation`) e só é publicado após revisão humana.

**Consequências:** revisão por diff e histórico de alterações; o seed atual (`V3__demo_content.sql`)
será substituído pelo importador.
