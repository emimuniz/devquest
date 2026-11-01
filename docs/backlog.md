# Backlog e próximos passos

## Concluído

- [x] **Fase 0** — descoberta técnica e plano
- [x] **1.1** Monorepo, Docker Compose, CI
- [x] **1.2** Cadastro, login, logout, perfil e preferências; testes de auth e isolamento
- [x] **1.3** Tela "Hoje" com missão real do banco, começar/continuar, estados de carregamento/erro/vazio

## Próximas entregas

- [ ] **2.1** Tabela `source`; importador de `content/*.yaml`; 3 missões completas da trilha Bancos de dados com fontes primárias (documentação do PostgreSQL)
- [ ] **2.2** `mission_step` + player das 7 etapas, salvando a etapa atual e permitindo retomar
- [ ] **2.3** Desafios (múltipla escolha, previsão de saída, análise de SQL), avaliação determinística, dicas progressivas, histórico de tentativas, conclusão da missão
- [ ] **2.4** Evidências de domínio e revisão espaçada configurável, com motivo visível; recomendação considerando pré-requisitos e revisões
- [ ] **Fase 3** Professor de IA (ver ADR 0004)
- [ ] **Fase 4** Dupla: convite, duelo, cooperativo, professor e aluno; decidir hospedagem compartilhada
- [ ] **Fase 5** XP, níveis, conquistas, metas e projetos

## Pendências técnicas

- Limite de tentativas de login e restrição de cadastro antes de qualquer deploy (ver security.md)
- Spring Session JDBC quando houver deploy
- Mapa de trilhas (tela) — junto com 2.2
- Avaliar ArchUnit para fronteiras entre módulos se o backend crescer
