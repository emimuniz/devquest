# Segurança e privacidade

## Implementado

- **Senhas:** BCrypt (`DelegatingPasswordEncoder`), 10–72 caracteres; senhas acima de 72 bytes são
  rejeitadas (o BCrypt ignoraria o excedente).
- **Sessão:** cookie HttpOnly, SameSite=Lax, `Secure` via `COOKIE_SECURE=true`; id de sessão trocado
  no login (contra fixação); logout invalida a sessão e limpa o token CSRF.
- **CSRF:** obrigatório em toda requisição que altera estado (testado).
- **Login:** mensagem genérica para e-mail inexistente e senha errada; o `DaoAuthenticationProvider`
  mitiga diferença de tempo entre os casos.
- **Autorização:** tudo em `/api/**` exige sessão, exceto cadastro, login e CSRF; o restante é negado
  por padrão. Endpoints de dados privados usam o usuário da sessão, nunca um id vindo do cliente.
  Há teste de isolamento entre contas.
- **Erros:** Problem Details (RFC 9457) sem stack trace nem eco dos dados enviados.
- **Segredos:** nenhum no repositório; `.env` ignorado pelo git. Credenciais padrão do banco valem
  apenas para desenvolvimento local.
- **Contêiner:** backend roda como usuário sem privilégios.

## Riscos conhecidos e pendências

| Risco | Mitigação planejada |
|---|---|
| Força bruta no login (sem limite de tentativas) | Limite por IP/e-mail antes de qualquer deploy público |
| Cadastro revela se um e-mail já existe (409) | Aceito para 2 usuários; revisar se abrir cadastro |
| Cadastro aberto a qualquer pessoa | Antes do deploy: código de convite ou lista de e-mails permitidos |
| Sessões em memória | Spring Session JDBC no deploy compartilhado |
| Prompt injection via fontes (Fase 3) | Ver ADR 0004 |
| Exposição de respostas no modo duelo (Fase 4) | Visibilidade aplicada na consulta do servidor + testes |
| Exclusão de conta ainda não exposta | `on delete cascade` já no esquema; endpoint na Fase 5 |
