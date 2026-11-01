# 0001 — Monólito modular

**Status:** aceita (2026-11-01)

**Contexto:** duas pessoas usuárias, equipe de desenvolvimento pequena, domínio ainda em descoberta.

**Decisão:** um único backend Spring Boot organizado por módulos de negócio (`identity`, `catalog`,
`learning`, …), cada um com `domain/application/infrastructure/web`. Entidades JPA são o modelo de
domínio (sem camada de mapeamento duplicada). Sem microsserviços, event sourcing ou CQRS.

**Consequências:** deploy e testes simples. As fronteiras são mantidas por convenção e revisão;
se começarem a se degradar, adicionamos testes ArchUnit ou Spring Modulith.
