# DevQuest

Plataforma gamificada para estudar engenharia de software em missões curtas, com revisão espaçada,
professor de IA e estudo em dupla.

> **A plataforma é uma escola explorável.** Depois de entrar, você está na Escola Técnica: fale com a Profª Helena
> (ou use o botão "Aula de hoje") para abrir a aula num caderno. Setas/WASD para andar, E ou Espaço para interagir;
> no celular, direcional e balão na tela. Ficha do aluno e sair ficam na barra superior.
>
> **Estado atual:** jornada em níveis. Nível 1 (Java do zero, 5 aulas) e Nível 2 (Bancos de dados, 3 aulas), cada
> aula com questionário e nota, prova final por nível (nota mínima 7) e projeto para passar de nível. A revisão
> espaçada (2.4) é a próxima entrega. Veja [docs/backlog.md](docs/backlog.md).

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | Java 25, Spring Boot 4.1 (Web MVC, Security, Data JPA, Validation), Flyway |
| Banco | PostgreSQL 18 |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui (Radix), TanStack Query, React Router |
| Jogo | Phaser 4 (carregado depois do login, fora das telas de entrada) |
| Testes | JUnit 5 + Testcontainers (Postgres real), Vitest + Testing Library |
| Infra | Docker Compose, GitHub Actions |

## Como executar

Pré-requisitos: Docker. Para desenvolver: também Java 25 e Node 22+.

### Tudo em contêineres

```bash
cp .env.example .env        # ajuste a senha do banco
docker compose up -d --build
```

Acesse http://localhost:3000, crie uma conta e você chega à escola.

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
frontend/  SPA: features/game (escola), features/missions (caderno da aula), components/ui (shadcn), lib/
docs/      arquitetura, decisões (ADRs), segurança e backlog
```

Detalhes em [docs/architecture.md](docs/architecture.md).
