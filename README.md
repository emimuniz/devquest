# DevQuest

Plataforma gamificada para estudar engenharia de software em missões curtas, com revisão espaçada,
professor de IA e estudo em dupla.

> **Estado atual:** Fase 1 concluída (cadastro, login, perfil, tela "Hoje" e início de missão).
> O player das etapas da missão, os desafios e o feedback chegam na Fase 2. Veja [docs/backlog.md](docs/backlog.md).

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | Java 25, Spring Boot 4.1 (Web MVC, Security, Data JPA, Validation), Flyway |
| Banco | PostgreSQL 18 |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui (Radix), TanStack Query, React Router |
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

As migrations do Flyway rodam automaticamente na subida do backend e criam dados de demonstração
(13 trilhas e 3 missões da trilha Bancos de dados).

## Testes

```bash
cd backend && ./mvnw verify      # precisa do Docker rodando (Testcontainers)
cd frontend && npm test && npm run lint && npm run build
```

## Estrutura

```
backend/   monólito modular: identity, catalog, learning, today, shared
frontend/  SPA: app/ (layout), features/<área>/, components/ui (shadcn), lib/ (api, tipos)
content/   missões revisadas em YAML (a partir da entrega 2.1)
docs/      arquitetura, decisões (ADRs), segurança e backlog
```

Detalhes em [docs/architecture.md](docs/architecture.md).
