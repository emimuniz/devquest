# DevQuest

Explore uma escola em pixel art e aprenda programação em aulas curtas. A jornada passa por
primeiros passos em Java, métodos, arrays e objetos, e bancos de dados relacionais. Cada aula
tem um questionário. Para avançar de nível, alcance nota 7 na prova e entregue o projeto.

## Como jogar

- Clique ou toque no chão, numa pessoa ou num prédio para caminhar até lá. Também dá para
  andar com as setas ou WASD e interagir com E ou Espaço. No celular, use o direcional e o balão.
- Na escola do relógio, fale com a professora Helena ou use **Aula de hoje**. Ao sair, o caderno
  guarda sua etapa no servidor. O boletim mostra o progresso da jornada.
- No jardim, pratique lógica com Luna e SQL com Bia. No laboratório de telhado azul, Ravi
  ensina arrays. Bit desafia você com laços e Ada com métodos. **Duelos** abre os nove treinos
  sem precisar andar pelo mapa.
- Siga ao sul do pátio para conhecer a **Vila do Sul**. Organize quadros com Íris (CSS),
  programe a colheita com Nico (Python) e envie uma versão do mapa com Sol (Git simulado).
  Atravesse a ponte para acender as luzes binárias com Jun. Cada oficina tem um experimento
  livre e um duelo. Você pode pular o experimento ou repeti-lo quantas vezes quiser.
- Cada partida sorteia três perguntas com quatro alternativas cada. Acerte duas para vencer e desbloquear
  o robô Pí. Vença cinco rivais para obter o Pí dourado e os nove para liberar o rastro de estrelas. Confira as explicações, reveja os
  erros e tente outra vez. Em **Duelos**, você também pode dispensar ou chamar o companheiro.

Os recordes de treino ficam no armazenamento local do navegador, separados por conta.
Eles não são sincronizados entre dispositivos e não alteram o boletim. Limpar os dados do site
apaga esses recordes. A progressão acadêmica continua no PostgreSQL.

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
`backend/src/main/resources/content` (12 missões em três níveis). Conteúdo inválido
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
