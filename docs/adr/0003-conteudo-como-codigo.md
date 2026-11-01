# 0003 — Conteúdo curado como código

**Status:** aceita e implementada (2026-11-01)

**Decisão:** missões revisadas por humanos vivem em `backend/src/main/resources/content/` como YAML
versionado no git, com fontes obrigatórias, e são importadas para o banco na subida da aplicação por um
importador idempotente. O conteúdo fica dentro do backend para ir no mesmo artefato (jar ou imagem) que
o código que o interpreta. Conteúdo gerado
por IA entra no banco como rascunho (`ai_generation`) e só é publicado após revisão humana.

**Consequências:** revisão por diff e histórico de alterações. O CI valida todo o conteúdo, porque os
testes sobem a aplicação com o importador. Mudar um arquivo de missão incrementa a versão dela, e
desafios mantêm o id entre versões (upsert por slug). O seed `V3__demo_content.sql` ficou só como
histórico: o importador assume as mesmas linhas pelo slug.
