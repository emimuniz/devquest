# 0002 — Autenticação por sessão com cookie

**Status:** aceita (2026-11-01)

**Decisão:** Spring Security com sessão no servidor, cookie `DEVQUEST_SESSION` HttpOnly + SameSite=Lax
(+ Secure em HTTPS), CSRF no padrão SPA (cookie `XSRF-TOKEN` legível + cabeçalho `X-XSRF-TOKEN`).
Senhas com BCrypt via `DelegatingPasswordEncoder`. Frontend e API servidos na mesma origem.

**Alternativa descartada:** JWT no navegador — exigiria armazenar token acessível a JavaScript
(risco de XSS) e não permite logout imediato sem lista de revogação.

**Consequências:** sessões ficam em memória: reiniciar o backend desloga todo mundo. Aceitável no MVP;
Spring Session JDBC resolve quando houver deploy compartilhado (Fase 4).
