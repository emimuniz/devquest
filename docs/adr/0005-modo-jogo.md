# 0005 — Modo jogo: simulação de vida numa escola de desenvolvimento

**Status:** aceita (2026-11-01); protótipo implementado

**Contexto:** a dupla quer que estudar pareça um jogo de simulação de vida em que se começa numa escola
e se avança por contextos de carreira. O mundo é **original**: usamos convenções do gênero (escola,
rotina, mentores, mapa explorável), sem copiar personagens, cenários, mecânicas ou arte de jogos existentes.

**Decisão:**

- O modo jogo é uma **camada de apresentação** sobre o mesmo backend. Aulas são as missões; o progresso
  é um só. O modo painel continua existindo (acessibilidade, celular, estudos rápidos).
- **Phaser 4** (motor 2D no navegador), carregado sob demanda na rota `/jogo`.
- Mapas descritos em texto (`features/game/world/`) e validados por testes (todo personagem alcançável).
  Migrar para o Tiled quando os mapas crescerem.
- Arte provisória desenhada por código (`phaser/textures.ts`). Trocar por um pacote de arte exige apenas
  gerar as mesmas chaves de textura a partir de imagens.
- Diálogos, aulas e qualquer texto ficam em React, fora do canvas, para ser acessíveis.
- Prioridade para computador (teclado). No celular, o modo painel é a recomendação.
- Presença do parceiro **em tempo real** (decisão da dupla), a implementar com a Fase 4. Exige servidor
  WebSocket e hospedagem compartilhada.

**Progressão por contextos (rascunho):** Escola Técnica → Estágio → Startup → Empresa de grande escala →
Liderança técnica. Novas áreas abrem por evidência de domínio, nunca por XP acumulado, e com caminhos
alternativos.

**Consequências:** custo maior em conteúdo e arte; o chunk do jogo tem ~360 kB gzip (só para quem abre a
Escola). Testes automatizados cobrem a lógica do mundo e os diálogos; o comportamento no canvas é
verificado com um roteiro de navegador sem interface (Playwright) usando um gancho de posição que só
existe em desenvolvimento.
