# Backlog e próximos passos

## Concluído

- [x] **Fase 0** — descoberta técnica e plano
- [x] **1.1** Monorepo, Docker Compose, CI
- [x] **1.2** Cadastro, login, logout, perfil e preferências; testes de auth e isolamento
- [x] **1.3** Tela "Hoje" com missão real do banco, começar/continuar, estados de carregamento/erro/vazio
- [x] **Nível 2 · Métodos, arrays e objetos** — 4 aulas (métodos, arrays, Strings e a armadilha do ==, classes e objetos), prova com banco de 14 questões e projeto "Notas da turma"; Bancos de dados passou a ser o Nível 3
- [x] **Níveis, provas e projetos** — Nível 1 do zero em Java (5 aulas), Nível 2 (Bancos de dados); questionário com nota em toda aula (obrigatório para concluir); prova final sorteada com nota mínima 7 e novas tentativas; projeto com checklist, repositório e reflexão; próximo nível só abre com o projeto entregue; boletim
- [x] **Visual aconchegante** — fachadas com telhado e janelas, sala de aula como cena interna (porta leva e traz), profundidade, sombras, caminhada em 4 direções, água, lampiões, pólen, tom quente, retratos nos diálogos
- [x] **Somente o modo escola** — modo painel removido; barra do jogo com progresso, "Aula de hoje", ficha do aluno e sair; controles de toque; fontes no fim do caderno
- [x] **2.2/2.3 (frontend)** Player das etapas (Markdown, natureza do conteúdo, fontes por etapa), desafios com feedback, dicas, "não sei" e resumo de conclusão; aberto como caderno no jogo e na página da missão; "Hoje" mostra a etapa atual
- [x] **Protótipo do modo jogo** — Escola Técnica explorável (Phaser 4), personagens com diálogos, Profª Helena oferece a aula do dia (ADR 0005)
- [x] **2.2/2.3 (backend)** Etapas, desafios com feedback por alternativa, dicas progressivas, "não sei" com solução comentada, bloqueio de avanço sem resolver, conclusão de missão
- [x] **2.1** Fontes, etapas e desafios no banco; importador validado de YAML; 3 missões completas de Bancos de dados com fontes da documentação do PostgreSQL 18; fontes exibidas na missão

## Próximas entregas

- [ ] **2.4** Evidências de domínio e revisão espaçada configurável, com motivo visível; recomendação considerando pré-requisitos e revisões
- [ ] **Fase 3** Professor de IA (ver ADR 0004)
- [ ] **Modo jogo, próximos passos** — sala de aula como cena própria, caderno de revisões, mapa do Estágio (Ato 2), estado dos prédios refletindo domínio, arte definitiva (pacote CC0 baixado manualmente ou arte própria)
- [ ] **Fase 4** Dupla (com presença em tempo real no jogo): convite, duelo, cooperativo, professor e aluno; decidir hospedagem compartilhada
- [ ] **Fase 5** XP, níveis, conquistas, metas e projetos

## Próximo conteúdo

- Próximo nível entre Java básico e Bancos de dados: coleções (ArrayList, Map), exceções e testes com JUnit
- Revisão humana das aulas do Nível 1 e dos bancos de questões das provas

## Pendências técnicas

- Limite de tentativas de login e restrição de cadastro antes de qualquer deploy (ver security.md)
- Spring Session JDBC quando houver deploy
- Mapa de trilhas (tela) — junto com 2.2
- 2.3: ao remover um desafio do YAML, o importador hoje apaga a linha; quando existirem tentativas, arquivar em vez de apagar
- Renderização de Markdown (tabelas, blocos de código) no player — escolher biblioteca na 2.2
- Revisão humana das 3 missões por quem vai estudar (o conteúdo foi conferido contra a documentação, mas merece uma segunda leitura)
- Avaliar ArchUnit para fronteiras entre módulos se o backend crescer
