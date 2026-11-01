# DevQuest

Plataforma gamificada para estudar engenharia de software em missões curtas, com revisão espaçada,
professor de IA e estudo em dupla.

> **Modo jogo (protótipo):** em `/jogo` (link "Escola"), explore a Escola Técnica e fale com a
> Profª Helena para começar a aula do dia: ela abre num caderno sobre o jogo. Setas/WASD para andar, E ou Espaço para interagir.
>
> **Estado atual:** Fases 1 e 2 (até a 2.3) concluídas: cadastro, perfil, tela "Hoje", 3 missões completas de
> Bancos de dados com fontes verificadas, player de etapas, desafios com dicas e "não sei". A revisão espaçada
> (2.4) é a próxima entrega. Veja [docs/backlog.md](docs/backlog.md).

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | Java 25, Spring Boot 4.1 (Web MVC, Security, Data JPA, Validation), Flyway |
| Banco | PostgreSQL 18 |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui (Radix), TanStack Query, React Router |
| Modo jogo | Phaser 4 (carregado só na rota `/jogo`) |
| Testes | JUnit 5 + Testcontainers (Postgres real), Vitest + Testing Library |
| Infra | Docker Compose, GitHub Actions |

## Como executar

Pré-requisitos: Docker. Para desenvolver: também Java 25 e Node 22+.

### Tudo em contêineres

```bash
cp .env.example .env        # ajuste a senha do banco
docker compose up -d --build
```

Acesse http://localhost:3000, crie uma conta e você verá sua primeira missão.

### Desenvolvimento (com hot reload)

```bash
docker compose up -d postgres            # banco na porta 5433

cd backend && ./mvnw spring-boot:run     # API em http://localhost:8080
cd frontend && npm install && npm run dev  # app em http://localhost:5173 (proxy de /api para 8080)
```

Na subida, o backend roda as migrations do Flyway e importa o conteúdo curado de
`backend/src/main/resources/content` (13 trilhas e 3 missões de Bancos de dados). Conteúdo inválido
impede a subida, com a lista de problemas no log. Veja [docs/content.md](docs/content.md).

## Testes

```bash
cd backend && ./mvnw verify      # precisa do Docker rodando (Testcontainers)
cd frontend && npm test && npm run lint && npm run build
```

## Estrutura

```
backend/   monólito modular: identity, catalog, learning, content, today, shared
           src/main/resources/content/  trilhas, fontes e missões em YAML
frontend/  SPA: app/ (layout), features/<área>/, components/ui (shadcn), lib/ (api, tipos)
docs/      arquitetura, decisões (ADRs), segurança e backlog
```

Detalhes em [docs/architecture.md](docs/architecture.md).
